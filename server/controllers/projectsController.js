import asyncHandler from '../utils/asyncHandler.js'
import * as projectService from '../services/projectService.js'

export const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.validated.body)
  res.status(201).json({ success: true, data: project })
})

export const listProjects = asyncHandler(async (req, res) => {
  const result = await projectService.listProjects(req.validated.query)
  res.json({ success: true, data: result.projects, pagination: result.pagination })
})

export const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProject(req.validated.params.id)
  res.json({ success: true, data: project })
})

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(
    req.validated.params.id,
    req.validated.body,
  )
  res.json({ success: true, data: project })
})

export const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.validated.params.id)
  res.json({ success: true, data: null, message: 'Project and its tasks were deleted.' })
})
