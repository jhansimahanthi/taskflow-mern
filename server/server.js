import 'dotenv/config'
import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = Number(process.env.PORT || 5000)

export async function startServer() {
  const connection = await connectDatabase()
  app.locals.databaseState = connection.readyState === 1 ? 'connected' : 'disconnected'

  const server = app.listen(port, () => {
    console.log(`TaskFlow API listening on http://localhost:${port}`)
  })

  connection.on('disconnected', () => {
    app.locals.databaseState = 'disconnected'
  })
  connection.on('connected', () => {
    app.locals.databaseState = 'connected'
  })

  return server
}

startServer().catch((error) => {
  console.error(`Unable to start TaskFlow API: ${error.message}`)
  process.exitCode = 1
})
