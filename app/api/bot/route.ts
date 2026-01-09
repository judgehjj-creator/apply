import { NextResponse } from 'next/server'
import { logAuditEvent } from '@/lib/auditLog'

// Middleware to check admin authentication
function checkAdminAuth() {
  // Use the same auth as admin applications
  return true // For now, will be checked in the calling function
}

export async function POST(request: Request) {
  try {
    const { action, userId, adminUser, type, careerType } = await request.json()

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID required' }, { status: 400 })
    }

    // Get bot API URL from environment - defaults to localhost:4567
    const BOT_API_URL = process.env.BOT_API_URL || 'http://localhost:4567'

    let success = false

    switch (action) {
      case 'send_interview_dm':
        try {
          const response = await fetch(`${BOT_API_URL}/send-interview-dm`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.BOT_API_KEY}`
            },
            body: JSON.stringify({ userId })
          })
          success = response.ok
        } catch (error) {
          console.error('Failed to call bot API for interview DM:', error)
        }
        if (success) {
          await logAuditEvent({
            action: 'INTERVIEW_REQUESTED',
            adminUser: adminUser || 'admin',
            targetId: userId,
            targetType: 'discord_user',
            details: { userId }
          })
        }
        break

      case 'send_acceptance_dm':
        try {
          const response = await fetch(`${BOT_API_URL}/send-acceptance-dm`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.BOT_API_KEY}`
            },
            body: JSON.stringify({ userId, type, careerType })
          })
          success = response.ok
        } catch (error) {
          console.error('Failed to call bot API for acceptance DM:', error)
        }
        if (success) {
          await logAuditEvent({
            action: 'APPLICATION_ACCEPTED',
            adminUser: adminUser || 'admin',
            targetId: userId,
            targetType: 'discord_user',
            details: { userId, type, careerType }
          })
        }
        break

      case 'send_decline_dm':
        try {
          const response = await fetch(`${BOT_API_URL}/send-decline-dm`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.BOT_API_KEY}`
            },
            body: JSON.stringify({ userId })
          })
          success = response.ok
        } catch (error) {
          console.error('Failed to call bot API for decline DM:', error)
        }
        if (success) {
          await logAuditEvent({
            action: 'APPLICATION_DECLINED',
            adminUser: adminUser || 'admin',
            targetId: userId,
            targetType: 'discord_user',
            details: { userId }
          })
        }
        break

      case 'move_channel_to_accepted':
        try {
          const response = await fetch(`${BOT_API_URL}/move-channel-to-accepted`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.BOT_API_KEY}`
            },
            body: JSON.stringify({ userId })
          })
          success = response.ok
        } catch (error) {
          console.error('Failed to call bot API for moving channel to accepted:', error)
        }
        if (success) {
          await logAuditEvent({
            action: 'CHANNEL_MOVED_TO_ACCEPTED',
            adminUser: adminUser || 'admin',
            targetId: userId,
            targetType: 'discord_user',
            details: { userId }
          })
        }
        break

      case 'move_channel_to_declined':
        try {
          const response = await fetch(`${BOT_API_URL}/move-channel-to-declined`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.BOT_API_KEY}`
            },
            body: JSON.stringify({ userId })
          })
          success = response.ok
        } catch (error) {
          console.error('Failed to call bot API for moving channel to declined:', error)
        }
        if (success) {
          await logAuditEvent({
            action: 'CHANNEL_MOVED_TO_DECLINED',
            adminUser: adminUser || 'admin',
            targetId: userId,
            targetType: 'discord_user',
            details: { userId }
          })
        }
        break

      default:
        return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
    }

    return NextResponse.json({ success })
  } catch (error) {
    console.error('Bot API error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Bot action failed' },
      { status: 500 }
    )
  }
}