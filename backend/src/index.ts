import { serve } from '@hono/node-server'
import { createApp, createDependencies } from './modules/gateway/app.js'

const deps = createDependencies()
const app = createApp(deps)

// Run periodic D4 TTL & project expiry sweep every 10 minutes
const sweepTimer = setInterval(() => {
  const res = deps.lifecycle.runSweep()
  if (res.expiredObjects > 0 || res.expiredProjects > 0) {
    console.log(
      `[EditFree Lifecycle] Swept ${res.expiredObjects} expired objects and ${res.expiredProjects} expired projects`,
    )
  }
}, 10 * 60 * 1000)
sweepTimer.unref()

// Run an initial startup sweep
deps.lifecycle.runSweep()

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
