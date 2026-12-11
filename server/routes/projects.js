import { Router } from 'express'
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from '../controllers/projectsController.js'
import validate from '../middleware/validate.js'
import {
  createProjectSchema,
  projectIdSchema,
  projectListSchema,
} from '../validation/schemas.js'

const router = Router()

router
  .route('/')
  .post(validate(createProjectSchema), createProject)
  .get(validate(projectListSchema), listProjects)

router
  .route('/:id')
  .get(validate(projectIdSchema), getProject)
  .put(validate(createProjectSchema.extend({ params: projectIdSchema.shape.params })), updateProject)
  .delete(validate(projectIdSchema), deleteProject)

export default router
