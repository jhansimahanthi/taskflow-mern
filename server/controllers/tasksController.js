import asyncHandler from '../utils/asyncHandler.js'
import * as taskService from '../services/taskService.js'

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.validated.body)
  res.status(201).json({ success: true, data: task })
})

export const listTasks = asyncHandler(async (req, res) => {
  const result = await taskService.listTasks(req.validated.query)
  res.json({ success: true, data: result.tasks, pagination: result.pagination })
})

export const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTask(req.validated.params.id)
  res.json({ success: true, data: task })
})

export const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.validated.params.id, req.validated.body)
  res.json({ success: true, data: task })
})

export const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.validated.params.id)
  res.json({ success: true, data: null, message: 'Task deleted.' })
})
