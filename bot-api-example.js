// Example Bot API Server (host this separately)
// This is what your external bot service should implement

import express from 'express'
import { sendInterviewDM, sendAcceptanceDM, sendDeclineDM, startBot } from './bot'

const app = express()
app.use(express.json())

// Start the bot when server starts
startBot()

// Authentication middleware
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (token === process.env.BOT_API_KEY) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

app.post('/send-interview-dm', authenticate, async (req, res) => {
  const { userId } = req.body
  if (!userId) {
    return res.status(400).json({ error: 'userId required' })
  }

  const success = await sendInterviewDM(userId)
  res.json({ success })
})

app.post('/send-acceptance-dm', authenticate, async (req, res) => {
  const { userId } = req.body
  if (!userId) {
    return res.status(400).json({ error: 'userId required' })
  }

  const success = await sendAcceptanceDM(userId)
  res.json({ success })
})

app.post('/send-decline-dm', authenticate, async (req, res) => {
  const { userId } = req.body
  if (!userId) {
    return res.status(400).json({ error: 'userId required' })
  }

  const success = await sendDeclineDM(userId)
  res.json({ success })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Bot API server running on port ${PORT}`)
})