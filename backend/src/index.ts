import { serve } from '@hono/node-server'
import { createApp, createDependencies } from './modules/gateway/app.js'

const deps = createDependencies()
const app = createApp(deps)

const recoveredJobs = deps.jobs.recoverPendingJobs()
if (recoveredJobs > 0) {
  console.log(`[EditFree Jobs] Resumed ${recoveredJobs} unfinished job(s)`)
}

// Run periodic D4 TTL & project expiry sweep every 10 minutes
const sweepTimer = setInterval(() => {
  void (async () => {
    const res = deps.lifecycle.runSweep()
    await deps.storage.flushPendingWrites?.()
    if (res.expiredObjects > 0 || res.expiredProjects > 0) {
      console.log(
        `[EditFree Lifecycle] Swept ${res.expiredObjects} expired objects and ${res.expiredProjects} expired projects`,
      )
    }
  })().catch((error: unknown) => {
    console.error('[EditFree Lifecycle] Sweep failed', error)
  })
}, 10 * 60 * 1000)
sweepTimer.unref()

// Run an initial startup sweep
deps.lifecycle.runSweep()
await deps.storage.flushPendingWrites?.()

const server = serve(
  {
    fetch: app.fetch,
    hostname: deps.config.host,
    port: deps.config.port,
  },
  (info) => {
    console.log(
      `EditFree API listening on http://${deps.config.host}:${info.port} (providers: ${deps.pipeline.listConfiguredProviders().join(', ')})`,
    )
  },
)

const shutdown = () => {
  clearInterval(sweepTimer)
  server.close(() => {
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
