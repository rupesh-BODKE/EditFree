import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sharp = require('../backend/node_modules/sharp')

const PORT = 34567
const BASE = `http://127.0.0.1:${PORT}`
const TMP_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'editfree-smoke-'))
const OPS_KEY = 'smoke-ops-key'

const child = spawn(process.execPath, ['backend/dist/index.js'], {
  env: {
    ...process.env,
    PORT: String(PORT),
    HOST: '127.0.0.1',
    DATA_DIR: TMP_DATA,
    OPS_ADMIN_KEY: OPS_KEY,
  },
  stdio: ['ignore', 'pipe', 'pipe'],
})

async function waitForHealth() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${BASE}/health`)
      if (res.ok) return await res.json()
    } catch {
      // waiting for startup
    }
    await new Promise((r) => setTimeout(r, 150))
  }
  throw new Error('Backend failed to start within timeout')
}

async function run() {
  try {
    const health = await waitForHealth()
    assert.equal(health.status, 'ok')
    assert.ok(health.providers.includes('editfree-local-cv'))

    // 1. Referrer session
    const r1 = await (await fetch(`${BASE}/v1/sessions/anonymous`, { method: 'POST' })).json()
    assert.match(r1.session.referralCode, /^EF[0-9A-F]{6}$/)

    // 2. Referred friend session (+2 welcome bonus)
    const r2 = await (
      await fetch(`${BASE}/v1/sessions/anonymous`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ referredBy: r1.session.referralCode }),
      })
    ).json()
    assert.equal(r2.quota.capPerDay, 7)

    // 3. Upload a real 64x64 test PNG (white background, red center)
    const imgBuf = await sharp({
      create: { width: 64, height: 64, channels: 4, background: { r: 245, g: 245, b: 250, alpha: 1 } },
    })
      .composite([
        {
          input: await sharp({
            create: { width: 24, height: 24, channels: 4, background: { r: 220, g: 38, b: 38, alpha: 1 } },
          })
            .png()
            .toBuffer(),
          top: 20,
          left: 20,
        },
      ])
      .png()
      .toBuffer()

    const slot = await (
      await fetch(`${BASE}/v1/uploads`, {
        method: 'POST',
        headers: { authorization: `Bearer ${r2.token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ contentType: 'image/png', contentBytes: imgBuf.length }),
      })
    ).json()

    const putRes = await fetch(`${BASE}${slot.putUrl}`, {
      method: 'PUT',
      headers: { 'content-type': 'image/png' },
      body: imgBuf,
    })
    assert.equal(putRes.status, 200)

    // 4. Submit async AI cutout job & poll until SUCCEEDED
    const sub = await fetch(`${BASE}/v1/jobs`, {
      method: 'POST',
      headers: { authorization: `Bearer ${r2.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        operation: 'removeBackground',
        inputKey: slot.uploadKey,
        params: { output: 'cutout' },
        idempotencyKey: 'smoke-cutout-001',
      }),
    })
    assert.equal(sub.status, 202)
    const { job: initialJob } = await sub.json()

    let finalJob = initialJob
    for (let i = 0; i < 40 && !['SUCCEEDED', 'FAILED', 'CANCELLED'].includes(finalJob.state); i++) {
      await new Promise((r) => setTimeout(r, 80))
      const polled = await (
        await fetch(`${BASE}/v1/jobs/${initialJob.jobId}`, {
          headers: { authorization: `Bearer ${r2.token}` },
        })
      ).json()
      finalJob = polled.job
    }
    assert.equal(finalJob.state, 'SUCCEEDED')
    assert.ok(finalJob.resultUrl)

    const outBuf = Buffer.from(await (await fetch(`${BASE}${finalJob.resultUrl}`)).arrayBuffer())
    const outMeta = await sharp(outBuf).metadata()
    assert.equal(outMeta.hasAlpha, true)

    // 5. Verify referrer earned +3 bonus AI edits
    const refStats = await (
      await fetch(`${BASE}/v1/referrals/stats`, {
        headers: { authorization: `Bearer ${r1.token}` },
      })
    ).json()
    assert.equal(refStats.referral.convertedCount, 1)
    assert.equal(refStats.quota.capPerDay, 8)

    // 6. Verify protected Ops Dashboard
    const opsUnauth = await fetch(`${BASE}/v1/ops/dashboard`)
    assert.equal(opsUnauth.status, 401)
    const ops = await (
      await fetch(`${BASE}/v1/ops/dashboard`, { headers: { 'x-ops-key': OPS_KEY } })
    ).json()
    assert.equal(ops.users.totalIdentities, 2)
    assert.equal(ops.growth.referralConversions, 1)

    // 7. Verify instant session data deletion (204)
    const delRes = await fetch(`${BASE}/v1/sessions/current/content`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${r2.token}` },
    })
    assert.equal(delRes.status, 204)

    console.log('EditFree E2E HTTP smoke suite PASSED (health, referral +bonus, upload, AI cutout PNG, ops dashboard, instant delete).')
  } finally {
    child.kill('SIGTERM')
    fs.rmSync(TMP_DATA, { recursive: true, force: true })
  }
}

run().catch((err) => {
  console.error('EditFree E2E smoke FAILED:', err)
  process.exit(1)
})
