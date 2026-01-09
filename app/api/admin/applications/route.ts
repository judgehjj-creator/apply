import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { logAuditEvent } from '@/lib/auditLog'
import { readDatabase, updateApplication, deleteApplication } from '@/lib/storage'

// Middleware to check admin authentication
function checkAdminAuth() {
  const cookieStore = cookies()
  const adminSession = cookieStore.get('admin_session')?.value
  const validToken = process.env.ADMIN_SESSION_SECRET || 'admin-authenticated'
  
  if (!adminSession || adminSession !== validToken) {
    return false
  }
  return true
}

export async function GET(request: Request) {
  // Check authentication
  if (!checkAdminAuth()) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const db = await readDatabase()
    console.log('Admin fetching applications, count:', db.applications?.length || 0)
    console.log('Applications data:', db.applications)
    return NextResponse.json(db.applications || [])
  } catch (error) {
    console.error('Error fetching applications for admin:', error)
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  // Check authentication
  if (!checkAdminAuth()) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const { id, status, type, careerType, applicationType } = await request.json()
    const db = await readDatabase()
    
    const app: any = db.applications.find((app: any) => app.id === id)
    if (app) {
      const updateData: any = {
        updatedAt: new Date().toISOString()
      }
      
      // Handle status updates
      if (status !== undefined) {
        const oldStatus = app.status
        updateData.status = status
        
        // Trigger bot actions for Helper applications
        if (app.type === 'helper' && app.sessionDiscordId) {
          if (status === 'Interview Requested') {
            // Send interview DM
            try {
              await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:8000'}/api/bot`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'send_interview_dm',
                  userId: app.sessionDiscordId,
                  adminUser: 'admin'
                })
              })
            } catch (error) {
              console.error('Failed to send interview DM:', error)
            }
          } else if (status === 'Accepted') {
            // Send acceptance DM
            try {
              await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:8000'}/api/bot`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'send_acceptance_dm',
                  userId: app.sessionDiscordId,
                  adminUser: 'admin'
                })
              })
            } catch (error) {
              console.error('Failed to send acceptance DM:', error)
            }
            
            // Move interview channel to accepted category
            try {
              await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:8000'}/api/bot`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'move_channel_to_accepted',
                  userId: app.sessionDiscordId,
                  adminUser: 'admin'
                })
              })
            } catch (error) {
              console.error('Failed to move channel to accepted category:', error)
            }
          } else if (status === 'Declined') {
            // Send decline DM
            try {
              await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:8000'}/api/bot`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'send_decline_dm',
                  userId: app.sessionDiscordId,
                  adminUser: 'admin'
                })
              })
            } catch (error) {
              console.error('Failed to send decline DM:', error)
            }
            
            // Move interview channel to declined category
            try {
              await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:8000'}/api/bot`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'move_channel_to_declined',
                  userId: app.sessionDiscordId,
                  adminUser: 'admin'
                })
              })
            } catch (error) {
              console.error('Failed to move channel to declined category:', error)
            }
          }
        }
        
        // Log status change
        await logAuditEvent({
          action: 'APPLICATION_STATUS_CHANGED',
          adminUser: 'admin', // In production, get from session
          targetId: id,
          targetType: 'application',
          details: {
            oldStatus,
            newStatus: status,
            applicationType: app.type,
            discordId: app.sessionDiscordId
          }
        })
      }
      
      // Handle category updates
      if (type !== undefined || careerType !== undefined || applicationType !== undefined) {
        const oldCategory = app.careerType || app.type
        
        if (type !== undefined) updateData.type = type
        if (careerType !== undefined) updateData.careerType = careerType
        if (applicationType !== undefined) updateData.applicationType = applicationType
        
        // Clear conflicting fields
        if (type && type === 'helper') {
          updateData.careerType = null
          updateData.applicationType = null
        }
        
        // Log category change
        await logAuditEvent({
          action: 'APPLICATION_CATEGORY_CHANGED',
          adminUser: 'admin',
          targetId: id,
          targetType: 'application',
          details: {
            oldCategory,
            newCategory: careerType || type,
            discordUsername: app.discordUsername
          }
        })
      }
      
      await updateApplication(id, updateData)
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  // Check authentication
  if (!checkAdminAuth()) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: 'Application ID required' },
        { status: 400 }
      )
    }
    
    const db = await readDatabase()
    const appToDelete: any = db.applications.find((app: any) => app.id === id)
    
    await deleteApplication(id)
    
    // Log deletion
    if (appToDelete) {
      await logAuditEvent({
        action: 'APPLICATION_DELETED',
        adminUser: 'admin', // In production, get from session
        targetId: id,
        targetType: 'application',
        details: {
          applicationType: appToDelete.type,
          discordUsername: appToDelete.discordUsername,
          status: appToDelete.status
        }
      })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete application' },
      { status: 500 }
    )
  }
}
