import { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, EmbedBuilder } from 'discord.js'

let client: Client | null = null
let isInitialized = false

const INTERVIEW_CATEGORY_ID = '1436453776113270904'
const GUILD_ID = process.env.DISCORD_GUILD_ID || ''
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN || ''

// Store active interview channels
const activeInterviews = new Set()

export async function initializeBot() {
  if (isInitialized) return
  
  if (!BOT_TOKEN) {
    console.error('❌ DISCORD_BOT_TOKEN not found in environment variables')
    return
  }

  client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.DirectMessages
    ]
  })

  client.once('ready', () => {
    console.log(`🤖 Discord bot logged in as ${client?.user?.tag}`)
  })

  client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return

    if (interaction.customId === 'join_interview') {
      await handleJoinInterview(interaction)
    }
  })

  try {
    await client.login(BOT_TOKEN)
    isInitialized = true
    console.log('✅ Discord bot initialized')
  } catch (error) {
    console.error('❌ Failed to initialize Discord bot:', error)
  }
}

async function handleJoinInterview(interaction: any) {
  const userId = interaction.user.id
  const username = interaction.user.username

  // Check if user already has an active interview channel
  const existingChannel = interaction.guild?.channels.cache.find(
    (ch: any) => ch.name === `int-${username}` && ch.type === ChannelType.GuildText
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
    const channel = await interaction.guild?.channels.create({
      name: `int-${username}`,
      type: ChannelType.GuildText,
      parent: INTERVIEW_CATEGORY_ID,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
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

export async function sendInterviewDM(userId: string): Promise<boolean> {
  if (!client || !isInitialized) {
    console.error('❌ Bot not initialized')
    return false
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

    await user.send({ embeds: [embed], components: [row.toJSON()] })
    console.log(`📤 Interview DM sent to ${userId}`)
    return true
  } catch (error) {
    console.error(`❌ Failed to send DM to ${userId}:`, error)
    return false
  }
}

export async function sendAcceptanceDM(userId: string): Promise<boolean> {
  if (!client || !isInitialized) {
    console.error('❌ Bot not initialized')
    return false
  }

  try {
    const user = await client.users.fetch(userId)
    await user.send('🎉 Congratulations!\nYou have been selected as a Helper.')
    console.log(`📤 Acceptance DM sent to ${userId}`)
    return true
  } catch (error) {
    console.error(`❌ Failed to send acceptance DM to ${userId}:`, error)
    return false
  }
}

export async function sendDeclineDM(userId: string): Promise<boolean> {
  if (!client || !isInitialized) {
    console.error('❌ Bot not initialized')
    return false
  }

  try {
    const user = await client.users.fetch(userId)
    await user.send('Thank you for your time.\nUnfortunately, you were not selected after the interview.')
    console.log(`📤 Decline DM sent to ${userId}`)
    return true
  } catch (error) {
    console.error(`❌ Failed to send decline DM to ${userId}:`, error)
    return false
  }
}
