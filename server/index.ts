import express from 'express'
import cors from 'cors'
import path from 'path'
import { initSchema } from './db/schema'
import uploadRouter from './routes/upload'
import vocabularyRouter from './routes/vocabulary'
import studyRouter from './routes/study'
import statsRouter from './routes/stats'
import sessionsRouter from './routes/sessions'
import settingsRouter from './routes/settings'

const app = express()
const PORT = 3001

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

// Initialize DB schema on startup
initSchema()
console.log('Database initialized.')

// Routes
app.use('/api/upload', uploadRouter)
app.use('/api/items', vocabularyRouter)
app.use('/api/study', studyRouter)
app.use('/api/stats', statsRouter)
app.use('/api/sessions', sessionsRouter)
app.use('/api/settings', settingsRouter)

// Serve built client in production
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(process.cwd(), 'dist/client')
  app.use(express.static(clientDist))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
