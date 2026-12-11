import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'
import app from '../app.js'

describe('Mongo-backed REST workflows', () => {
  let database
  let projectId
  let pendingTaskId
  let completedTaskId

  before(async () => {
    database = await MongoMemoryServer.create({
      instance: { launchTimeout: 30000 },
    })
    await mongoose.connect(database.getUri())
    app.locals.databaseState = 'connected'
  })

  after(async () => {
    await mongoose.disconnect()
    if (database) await database.stop()
  })

  it('creates a project and calculates empty progress', async () => {
    const response = await request(app)
      .post('/api/projects')
      .send({
        name: 'Assessment project',
        description: 'Integration test project',
        startDate: '2026-01-01',
        endDate: '2027-01-01',
        status: 'In Progress',
      })
      .expect(201)

    projectId = response.body.data._id
    assert.equal(response.body.data.progress, 0)
    assert.equal(response.body.data.taskCount, 0)

    const detail = await request(app).get(`/api/projects/${projectId}`).expect(200)
    assert.equal(detail.body.data.name, 'Assessment project')
  })

  it('creates tasks and rejects references to missing projects', async () => {
    const pending = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Review requirements',
        description: 'Confirm the assessment scope',
        projectId,
        priority: 'High',
        status: 'Pending',
        startDate: '2025-01-01',
        dueDate: '2025-01-02',
      })
      .expect(201)
    pendingTaskId = pending.body.data._id

    const completed = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Set up workspace',
        projectId,
        priority: 'Low',
        status: 'Completed',
        startDate: '2026-01-02',
        dueDate: '2026-01-03',
      })
      .expect(201)
    completedTaskId = completed.body.data._id
    assert.equal(completed.body.data.projectId.name, 'Assessment project')

    await request(app)
      .post('/api/tasks')
      .send({
        title: 'Invalid project task',
        projectId: new mongoose.Types.ObjectId().toString(),
        startDate: '2026-01-01',
        dueDate: '2026-01-02',
      })
      .expect(400)
  })

  it('filters tasks, reports live dashboard counts, and derives project progress', async () => {
    const overdue = await request(app).get('/api/tasks?overdue=true').expect(200)
    assert.equal(overdue.body.data.length, 1)
    assert.equal(overdue.body.data[0]._id, pendingTaskId)
    const notOverdueOnly = await request(app).get('/api/tasks?overdue=false').expect(200)
    assert.equal(notOverdueOnly.body.pagination.total, 2)

    const filtered = await request(app)
      .get(`/api/tasks?projectId=${projectId}&priority=High&sortBy=dueDate`)
      .expect(200)
    assert.equal(filtered.body.pagination.total, 1)

    const stats = await request(app).get('/api/dashboard/stats').expect(200)
    assert.equal(stats.body.data.totalProjects, 1)
    assert.equal(stats.body.data.totalTasks, 2)
    assert.equal(stats.body.data.pendingTasks, 1)
    assert.equal(stats.body.data.completedTasks, 1)
    assert.equal(stats.body.data.overdueTasks, 1)
    assert.equal(stats.body.data.projectProgress[0].progress, 50)
  })

  it('updates, retrieves, deletes records, and cascades project deletion', async () => {
    const updated = await request(app)
      .put(`/api/tasks/${pendingTaskId}`)
      .send({
        title: 'Review requirements',
        description: 'Verified',
        projectId,
        priority: 'Medium',
        status: 'Completed',
        startDate: '2025-01-01',
        dueDate: '2025-01-02',
      })
      .expect(200)
    assert.equal(updated.body.data.status, 'Completed')

    const task = await request(app).get(`/api/tasks/${pendingTaskId}`).expect(200)
    assert.equal(task.body.data.title, 'Review requirements')

    const projectUpdate = await request(app)
      .put(`/api/projects/${projectId}`)
      .send({
        name: 'Assessment project updated',
        description: 'Updated',
        startDate: '2026-01-01',
        endDate: '2027-01-01',
        status: 'Completed',
      })
      .expect(200)
    assert.equal(projectUpdate.body.data.status, 'Completed')

    await request(app).delete(`/api/tasks/${completedTaskId}`).expect(200)
    await request(app).delete(`/api/projects/${projectId}`).expect(200)
    await request(app).get(`/api/projects/${projectId}`).expect(404)
    const tasks = await request(app).get('/api/tasks').expect(200)
    assert.equal(tasks.body.pagination.total, 0)
  })

  it('returns not found for valid IDs without matching records', async () => {
    const missingId = new mongoose.Types.ObjectId().toString()
    const response = await request(app).get(`/api/tasks/${missingId}`).expect(404)
    assert.equal(response.body.error.message, 'Task not found.')
  })
})
