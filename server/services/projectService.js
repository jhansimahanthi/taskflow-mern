import mongoose from 'mongoose'
import Project from '../models/Project.js'
import Task from '../models/Task.js'
import AppError from '../utils/AppError.js'
import { ensureDateOrder } from '../utils/dateValidation.js'

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function attachProgress(projects) {
  if (projects.length === 0) return []

  const counts = await Task.aggregate([
    { $match: { projectId: { $in: projects.map(({ _id }) => _id) } } },
    {
      $group: {
        _id: '$projectId',
        total: { $sum: 1 },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
      },
    },
  ])
  const countByProject = new Map(counts.map((count) => [String(count._id), count]))

  return projects.map((project) => {
    const count = countByProject.get(String(project._id)) || { total: 0, completed: 0 }
    return {
      ...project.toJSON(),
      taskCount: count.total,
      progress: count.total ? Math.round((count.completed / count.total) * 100) : 0,
    }
  })
}

export async function listProjects(query) {
  const page = Number(query.page || 1)
  const limit = Number(query.limit || 50)
  const filter = {}

  if (query.status) filter.status = query.status
  if (query.search) filter.name = { $regex: escapeRegex(query.search), $options: 'i' }

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Project.countDocuments(filter),
  ])

  return {
    projects: await attachProgress(projects),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  }
}

export async function getProject(id) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Project ID is invalid.', 400)
  const project = await Project.findById(id)
  if (!project) throw new AppError('Project not found.', 404)
  return (await attachProgress([project]))[0]
}

export async function createProject(data) {
  ensureDateOrder(data.startDate, data.endDate)
  const project = await Project.create(data)
  return { ...project.toJSON(), taskCount: 0, progress: 0 }
}

export async function updateProject(id, data) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Project ID is invalid.', 400)
  ensureDateOrder(data.startDate, data.endDate)
  const project = await Project.findByIdAndUpdate(id, data, {
    returnDocument: 'after',
    runValidators: true,
  })
  if (!project) throw new AppError('Project not found.', 404)
  return (await attachProgress([project]))[0]
}

export async function deleteProject(id) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Project ID is invalid.', 400)
  const project = await Project.findById(id)
  if (!project) throw new AppError('Project not found.', 404)
  await Task.deleteMany({ projectId: project._id })
  await project.deleteOne()
}
