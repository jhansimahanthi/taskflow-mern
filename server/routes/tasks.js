import { Router } from 'express'
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from '../controllers/tasksController.js'
import validate from '../middleware/validate.js'
import {
  taskCreateSchema,
  taskIdSchema,
  taskListSchema,
} from '../validation/schemas.js'

const router = Router()

router
  .route('/')
  .post(validate(taskCreateSchema), createTask)
  .get(validate(taskListSchema), listTasks)

router
  .route('/:id')
  .get(validate(taskIdSchema), getTask)
  .put(validate(taskCreateSchema.extend({ params: taskIdSchema.shape.params })), updateTask)
  .delete(validate(taskIdSchema), deleteTask)

export default router
