import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import request from 'supertest'
import app from '../app.js'
import { isValidDateOnly } from '../utils/dateValidation.js'

describe('TaskFlow API validation and health', () => {
  it('reports liveness before a database is configured', async () => {
    const response = await request(app).get('/api/health').expect(200)
    assert.equal(response.body.success, true)
    assert.equal(response.body.data.database, 'disconnected')
  })

  it('allows local Vite development ports but blocks unrelated browser origins', async () => {
    const local = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5174')
      .expect(200)
    assert.equal(local.headers['access-control-allow-origin'], 'http://localhost:5174')

    const external = await request(app)
      .get('/api/health')
      .set('Origin', 'https://example.invalid')
      .expect(403)
    assert.equal(external.body.error.message, 'This origin is not allowed by CORS.')
  })

  it('rejects invalid project input before database access', async () => {
    const response = await request(app)
      .post('/api/projects')
      .send({ name: '', startDate: '2026-02-31', endDate: '2026-01-01' })
      .expect(400)

    assert.equal(response.body.success, false)
    assert.ok(response.body.error.details.length >= 2)
  })

  it('rejects malformed resource IDs before database access', async () => {
    const response = await request(app).get('/api/tasks/not-an-id').expect(400)
    assert.equal(response.body.error.message, 'Task ID is invalid.')
  })

  it('validates real calendar dates in date-only form', () => {
    assert.equal(isValidDateOnly('2026-12-11'), true)
    assert.equal(isValidDateOnly('2026-02-30'), false)
    assert.equal(isValidDateOnly('12/11/2026'), false)
  })
})
