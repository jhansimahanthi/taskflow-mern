import cors from 'cors'
import express from 'express'
import dashboardRoutes from './routes/dashboard.js'
import projectRoutes from './routes/projects.js'
import taskRoutes from './routes/tasks.js'
import errorHandler from './middleware/errorHandler.js'
import AppError from './utils/AppError.js'

const app = express()
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

function isLocalDevelopmentOrigin(origin) {
  if (process.env.NODE_ENV === 'production') return false
  try {
    const { hostname, protocol } = new URL(origin)
    return ['localhost', '127.0.0.1', '[::1]'].includes(hostname)
      && ['http:', 'https:'].includes(protocol)
  } catch {
    return false
  }
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || isLocalDevelopmentOrigin(origin)) {
        return callback(null, true)
      }
      return callback(new AppError('This origin is not allowed by CORS.', 403))
    },
  }),
)
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      database: req.app.locals.databaseState || 'disconnected',
    },
  })
})

app.use('/api/projects', projectRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { message: 'The requested endpoint does not exist.' },
  })
})

app.use(errorHandler)

export default app
