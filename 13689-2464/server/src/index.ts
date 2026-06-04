import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { router as authRouter } from './auth/index.js'
import { router as apiRouter } from './routes/index.js'
import { setupGameHandlers } from './game/RoomManager.js'
import { initializeDatabase } from './database.js'

const app = express()

app.use(cors())
app.use(express.json())

const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
})

app.use('/auth', authRouter)
app.use('/api', apiRouter)

setupGameHandlers(io)

initializeDatabase()

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000

httpServer.listen(PORT, () => {
  console.log(`Archery Game Server running on port ${PORT}`)
})
