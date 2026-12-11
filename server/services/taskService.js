import mongoose from 'mongoose'
import Project from '../models/Project.js'
import Task from '../models/Task.js'
import AppError from '../utils/AppError.js'
import { ensureDateOrder, startOfToday } from '../utils/dateValidation.js'

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function makeFilter(query) {
  const filter = {}
  if (query.projectId) filter.projectId = query.projectId
  if (query.priority) filter.priority = query.priority
  if (query.status) filter.status = query.status
  if (query.overdue) {
    filter.$and = [
      { dueDate: { $lt: startOfToday() } },
      { status: { $ne: 'Completed' } },
    ]
  }
  if (query.search) {
    const safeSearch = escapeRegex(query.search)
    filter.$or = [
      { title: { $regex: safeSearch, $options: 'i' } },
      { description: { $regex: safeSearch, $options: 'i' } },
    ]
  }
  return filter
}

export async function listTasks(query) {
  const page = Number(query.page || 1)
  const limit = Number(query.limit || 50)
  const sortBy = query.sortBy || 'dueDate'
  const sortOrder = query.sortOrder === 'desc' ? -1 : 1
  const filter = makeFilter(query)

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('projectId', 'name status')
      .sort({ [sortBy]: sortOrder, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ])

  return {
    tasks,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  }
}

export async function getTask(id) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Task ID is invalid.', 400)
  const task = await Task.findById(id).populate('projectId', 'name status')
  if (!task) throw new AppError('Task not found.', 404)
  return task
}

async function ensureProject(projectId) {
  if (!mongoose.isValidObjectId(projectId)) throw new AppError('Project ID is invalid.', 400)
  if (!(await Project.exists({ _id: projectId }))) {
    throw new AppError('The selected project does not exist.', 400)
  }
}

export async function createTask(data) {
  ensureDateOrder(data.startDate, data.dueDate, ['Start date', 'Due date'])
  await ensureProject(data.projectId)
  const task = await Task.create(data)
  return task.populate('projectId', 'name status')
}

export async function updateTask(id, data) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Task ID is invalid.', 400)
  ensureDateOrder(data.startDate, data.dueDate, ['Start date', 'Due date'])
  await ensureProject(data.projectId)
  const task = await Task.findByIdAndUpdate(id, data, {
    returnDocument: 'after',
    runValidators: true,
  }).populate('projectId', 'name status')
  if (!task) throw new AppError('Task not found.', 404)
  return task
}

export async function deleteTask(id) {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Task ID is invalid.', 400)
  const task = await Task.findByIdAndDelete(id)
  if (!task) throw new AppError('Task not found.', 404)
}

export async function getDashboardStats() {
  const today = startOfToday()
  const [totalProjects, projects, totalTasks, taskGroups, overdueTasks, recentTasks] =
    await Promise.all([
      Project.countDocuments(),
      Project.find().sort({ updatedAt: -1 }).limit(5),
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Task.countDocuments({ dueDate: { $lt: today }, status: { $ne: 'Completed' } }),
      Task.find()
        .populate('projectId', 'name')
        .sort({ createdAt: -1 })
        .limit(6),
    ])

  const counts = Object.fromEntries(taskGroups.map(({ _id, count }) => [_id, count]))
  const projectProgress = await Promise.all(
    projects.map(async (project) => {
      const [taskCount, completedCount] = await Promise.all([
        Task.countDocuments({ projectId: project._id }),
        Task.countDocuments({ projectId: project._id, status: 'Completed' }),
      ])
      return {
        ...project.toJSON(),
        taskCount,
        progress: taskCount ? Math.round((completedCount / taskCount) * 100) : 0,
      }
    }),
  )

  return {
    totalProjects,
    totalTasks,
    pendingTasks: counts.Pending || 0,
    inProgressTasks: counts['In Progress'] || 0,
    completedTasks: counts.Completed || 0,
    overdueTasks,
    completionRate: totalTasks
      ? Math.round(((counts.Completed || 0) / totalTasks) * 100)
      : 0,
    recentTasks,
    projectProgress,
  }
}
