import type { AiOperation } from '../../types/contracts.js'
import type { AdapterInput, AdapterOutput, AiProviderAdapter } from './localCvAdapter.js'

interface CircuitState {
  failures: number
  openUntilMs: number
}

export interface PipelineExecutionResult {
  output: AdapterOutput
  providerId: string
  fallbackUsed: boolean
  segmentTimings: {
    inferenceMs: number
  }
}

/**
 * D3 AI Pipeline with provider registry, per-provider circuit breaker,
 * and automatic fallback chain execution.
 */
export class AiPipeline {
  private readonly adapters: AiProviderAdapter[] = []
  private readonly circuits = new Map<string, CircuitState>()
  private readonly breakerThreshold = 3
  private readonly breakerCooldownMs = 60_000

  register(adapter: AiProviderAdapter): void {
    this.adapters.push(adapter)
  }

  listConfiguredProviders(operation?: AiOperation): string[] {
    return this.adapters
      .filter((a) => a.isConfigured() && (!operation || a.supportedOperations.includes(operation)))
      .map((a) => a.id)
  }

  private isCircuitOpen(adapterId: string): boolean {
    const state = this.circuits.get(adapterId)
    if (!state) return false
    if (Date.now() > state.openUntilMs) {
      this.circuits.delete(adapterId)
      return false
    }
    return state.failures >= this.breakerThreshold
  }

  private recordFailure(adapterId: string): void {
    const current = this.circuits.get(adapterId) ?? { failures: 0, openUntilMs: 0 }
    const failures = current.failures + 1
    this.circuits.set(adapterId, {
      failures,
      openUntilMs: failures >= this.breakerThreshold ? Date.now() + this.breakerCooldownMs : 0,
    })
  }

  private recordSuccess(adapterId: string): void {
    this.circuits.delete(adapterId)
  }

  async execute(input: AdapterInput, signal?: AbortSignal): Promise<PipelineExecutionResult> {
    const candidates = this.adapters.filter(
      (a) =>
        a.isConfigured() &&
        a.supportedOperations.includes(input.operation) &&
        !this.isCircuitOpen(a.id),
    )

    if (candidates.length === 0) {
      throw new Error('NO_PROVIDER_AVAILABLE')
    }

    let lastError: unknown = null
    for (let i = 0; i < candidates.length; i++) {
      if (signal?.aborted) {
        throw new Error('ABORTED')
      }
      const adapter = candidates[i]
      const start = Date.now()
      try {
        const output = await adapter.execute(input, signal)
        this.recordSuccess(adapter.id)
        return {
          output,
          providerId: adapter.id,
          fallbackUsed: i > 0,
          segmentTimings: {
            inferenceMs: Date.now() - start,
          },
        }
      } catch (err) {
        if (signal?.aborted) throw err
        this.recordFailure(adapter.id)
        lastError = err
      }
    }

    throw lastError instanceof Error ? lastError : new Error('ALL_PROVIDERS_FAILED')
  }
}
