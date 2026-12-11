import asyncHandler from '../utils/asyncHandler.js'
import { getDashboardStats } from '../services/taskService.js'

export const getStats = asyncHandler(async (req, res) => {
  const stats = await getDashboardStats()
  res.json({ success: true, data: stats })
})
