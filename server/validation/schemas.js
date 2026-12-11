import { z } from 'zod'
import { isValidDateOnly } from '../utils/dateValidation.js'

const dateOnly = z.string().refine(isValidDateOnly, 'Enter a valid date.')
const projectStatuses = ['Planning', 'In Progress', 'Completed', 'On Hold']
const taskStatuses = ['Pending', 'In Progress', 'Completed']
const priorities = ['Low', 'Medium', 'High']

function dateRange(startKey, endKey, endLabel) {
  return (value, context) => {
    if (new Date(value[startKey]) > new Date(value[endKey])) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: [endKey],
        message: `${startKey === 'startDate' ? 'Start date' : 'Task start date'} must be on or before ${endLabel}.`,
      })
    }
  }
}

const projectBody = z
  .object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(1000).default(''),
    startDate: dateOnly,
    endDate: dateOnly,
    status: z.enum(projectStatuses).default('Planning'),
  })
  .superRefine(dateRange('startDate', 'endDate', 'end date'))

const taskBody = z
  .object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().max(2000).default(''),
    projectId: z.string().min(1),
    priority: z.enum(priorities).default('Medium'),
    status: z.enum(taskStatuses).default('Pending'),
    startDate: dateOnly,
    dueDate: dateOnly,
  })
  .superRefine(dateRange('startDate', 'dueDate', 'due date'))

const idParams = z.object({ id: z.string().min(1) })
const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().trim().max(100).optional(),
}

export const createProjectSchema = z.object({
  body: projectBody,
  params: z.object({}),
  query: z.object({}),
})

export const projectListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z
    .object({
      ...pageQuery,
      status: z.enum(projectStatuses).optional(),
    })
    .default({}),
})

export const projectIdSchema = z.object({
  body: z.object({}),
  params: idParams,
  query: z.object({}),
})

export const taskCreateSchema = z.object({
  body: taskBody,
  params: z.object({}),
  query: z.object({}),
})

export const taskListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z
    .object({
      ...pageQuery,
      projectId: z.string().optional(),
      priority: z.enum(priorities).optional(),
      status: z.enum(taskStatuses).optional(),
      overdue: z
        .union([
          z.literal('true').transform(() => true),
          z.literal('false').transform(() => false),
        ])
        .optional(),
      sortBy: z.enum(['dueDate', 'createdAt', 'title', 'priority']).default('dueDate'),
      sortOrder: z.enum(['asc', 'desc']).default('asc'),
    })
    .default({}),
})

export const taskIdSchema = projectIdSchema
