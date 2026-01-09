// Bot Server - Runs alongside the Next.js app
import express from 'express'
import { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, EmbedBuilder } from 'discord.js'
import { config } from 'dotenv'

config()

const app = express()
app.use(express.json())

// Discord bot setup
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ]
})

const INTERVIEW_CATEGORY_ID = '1436453776113270904'
const GUILD_ID = process.env.DISCORD_GUILD_ID || ''
const BOT_TOKEN = process.env.DISCORD_TOKEN || process.env.DISCORD_BOT_TOKEN || ''
const API_KEY = process.env.API_KEY || process.env.BOT_API_KEY || ''
const PORT = process.env.BOT_PORT || process.env.PORT || 4567

// Store active interview channels
const activeInterviews = new Set()

// Initialize bot
client.once('ready', () => {
  console.log(`🤖 Discord bot logged in as ${client.user?.tag}`)
})

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return

  if (interaction.customId === 'join_interview') {
    await handleJoinInterview(interaction)
  }
})

async function handleJoinInterview(interaction) {
  const userId = interaction.user.id
  const username = interaction.user.username

  const guild = client.guilds.cache.get(GUILD_ID)
  if (!guild) {
    await interaction.reply({ content: 'Guild not found.', ephemeral: true })
    return
  }

  // Check if user already has an active interview channel
  const existingChannel = guild.channels.cache.find(
    (ch) => ch.name === `int-${username}` && ch.type === ChannelType.GuildText
  )

  if (existingChannel) {
    await interaction.reply({
      content: 'You already have an active interview channel.',
      ephemeral: true
    })
    return
  }

  try {
    // Create interview channel
    const channel = await guild.channels.create({
      name: `int-${username}`,
      type: ChannelType.GuildText,
      parent: INTERVIEW_CATEGORY_ID,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: userId,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
        },
        // Add admin permissions
        {
          id: process.env.ADMIN_ROLE_ID || '',
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels]
        }
      ]
    })

    if (channel) {
      activeInterviews.add(userId)

      // Send welcome message
      await channel.send(`<@${userId}>\nPlease wait until our main admin joins to conduct your interview.`)

      await interaction.reply({
        content: `Interview channel created: ${channel}`,
        ephemeral: true
      })

      console.log(`✅ Interview channel created for ${username} (${userId}): ${channel.id}`)
    }
  } catch (error) {
    console.error('❌ Error creating interview channel:', error)
    await interaction.reply({
      content: 'Failed to create interview channel. Please try again later.',
      ephemeral: true
    })
  }
}

// Authentication middleware
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

  if (token === API_KEY) {
    next()
  } else {
    res.status(401).json({ error: 'Unauthorized' })
  }
}

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'online', 
    service: 'Discord API Bot', 
    bot: client.user?.tag || 'Not connected' 
  })
})

// Send interview DM
app.post('/send-interview-dm', authenticate, async (req, res) => {
  const { userId } = req.body
  if (!userId) {
    return res.status(400).json({ error: 'userId required' })
  }

  try {
    const user = await client.users.fetch(userId)
    const embed = new EmbedBuilder()
      .setTitle('Interview Invitation')
      .setDescription('Your application has been reviewed, and you have been selected for an interview.')
      .setColor(0x00ff00)

    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('join_interview')
          .setLabel('Join')
          .setStyle(ButtonStyle.Primary)
      )

    await user.send({ embeds: [embed], components: [row] })
    console.log(`📤 Interview DM sent to ${userId}`)
    res.json({ success: true })
  } catch (error) {
    console.error(`❌ Failed to send DM to ${userId}:`, error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Send acceptance DM
app.post('/send-acceptance-dm', authenticate, async (req, res) => {
  const { userId, type, careerType } = req.body
  if (!userId) {
    return res.status(400).json({ error: 'userId required' })
  }

  try {
    const user = await client.users.fetch(userId)
    
    let message = ''
    if (type === 'helper') {
      message = '🎉 Congratulations!\nYou have been selected as a Helper.'
    } else if (careerType === 'slayer') {
      message = '🎉 Congratulations!\nYou have been selected as a Slayer Carrier.'
    } else if (careerType === 'dungeon') {
      message = '🎉 Congratulations!\nYou have been selected as a Dungeon Carrier.'
    } else {
      message = '🎉 Congratulations!\nYour application has been accepted.'
    }
    
    await user.send(message)
    console.log(`📤 Acceptance DM sent to ${userId} (${careerType || type})`)
    res.json({ success: true })
  } catch (error) {
    console.error(`❌ Failed to send acceptance DM to ${userId}:`, error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Send decline DM
app.post('/send-decline-dm', authenticate, async (req, res) => {
  const { userId } = req.body
  if (!userId) {
    return res.status(400).json({ error: 'userId required' })
  }

  try {
    const user = await client.users.fetch(userId)
    await user.send('Thank you for your time.\nUnfortunately, you were not selected after the interview.')
    console.log(`📤 Decline DM sent to ${userId}`)
    res.json({ success: true })
  } catch (error) {
    console.error(`❌ Failed to send decline DM to ${userId}:`, error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Move channel to accepted category
app.post('/move-channel-to-accepted', authenticate, async (req, res) => {
  const { userId } = req.body
  if (!userId) {
    return res.status(400).json({ error: 'userId required' })
  }

  try {
    const user = await client.users.fetch(userId)
    const username = user.username

    const guild = client.guilds.cache.get(GUILD_ID)
    if (!guild) {
      return res.status(500).json({ error: 'Guild not found' })
    }

    // Find the interview channel for this user
    const channel = guild.channels.cache.find(
      (ch) => ch.name === `int-${username}` && ch.type === ChannelType.GuildText
    )

    if (!channel) {
      return res.status(404).json({ error: 'Interview channel not found' })
    }

    // Move channel to accepted category
    await channel.setParent('1436462936028614687')
    console.log(`✅ Interview channel moved to accepted category for ${username} (${userId})`)
    res.json({ success: true })
  } catch (error) {
    console.error(`❌ Failed to move channel to accepted category for ${userId}:`, error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Move channel to declined category
app.post('/move-channel-to-declined', authenticate, async (req, res) => {
  const { userId } = req.body
  if (!userId) {
    return res.status(400).json({ error: 'userId required' })
  }

  try {
    const user = await client.users.fetch(userId)
    const username = user.username

    const guild = client.guilds.cache.get(GUILD_ID)
    if (!guild) {
      return res.status(500).json({ error: 'Guild not found' })
    }

    // Find the interview channel for this user
    const channel = guild.channels.cache.find(
      (ch) => ch.name === `int-${username}` && ch.type === ChannelType.GuildText
    )

    if (!channel) {
      return res.status(404).json({ error: 'Interview channel not found' })
    }

    // Move channel to declined category
    await channel.setParent('1436463032174776420')
    console.log(`✅ Interview channel moved to declined category for ${username} (${userId})`)
    res.json({ success: true })
  } catch (error) {
    console.error(`❌ Failed to move channel to declined category for ${userId}:`, error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Start bot and server
async function start() {
  if (!BOT_TOKEN) {
    console.error('❌ DISCORD_TOKEN not found in environment variables')
    process.exit(1)
  }

  try {
    // Login to Discord
    await client.login(BOT_TOKEN)

    // Start Express server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Bot API server running on port ${PORT}`)
      console.log(`📡 Bot service initialized`)
    })
  } catch (error) {
    console.error('❌ Failed to start bot:', error)
    process.exit(1)
  }
}

start()
