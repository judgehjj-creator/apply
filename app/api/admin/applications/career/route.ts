import { NextResponse } from 'next/server'
import { readDatabase, updateApplication } from '@/lib/storage'
import { logAuditEvent } from '@/lib/auditLog'

export async function GET() {
  try {
    const data = await readDatabase()
    const allApplications = data.applications || []
    
    console.log('Total applications in database:', allApplications.length)
    console.log('Sample application types:', allApplications.slice(0, 3).map((app: any) => ({
      type: app.type,
      applicationType: app.applicationType,
      careerType: app.careerType
    })))
    
    // Filter for career applications only
    const careerApplications = allApplications.filter(
      (app: any) => app.applicationType === 'career' || app.careerType
    )
    
    console.log('Filtered career applications:', careerApplications.length)
    console.log('Career apps:', careerApplications.map((app: any) => ({
      id: app.id,
      type: app.type,
      applicationType: app.applicationType,
      careerType: app.careerType
    })))
    
    return NextResponse.json(careerApplications)
  } catch (error) {
    console.error('Error fetching career applications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch career applications' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, status } = body
    
    if (!id || !status) {
      return NextResponse.json(
        { error: 'Missing id or status' },
        { status: 400 }
      )
    }
    
    console.log('Updating career application:', { id, status })
    
    // Get the application before updating to check its details
    const db = await readDatabase()
    const app = db.applications.find((app: any) => app.id === id)
    
    await updateApplication(id, {
      status,
      updatedAt: new Date().toISOString(),
    })
    
    // Send bot DM if application has Discord ID
    if (app && (app as any).sessionDiscordId) {
      if (status === 'approved') {
        // Send acceptance DM
        try {
          await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:8000'}/api/bot`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'send_acceptance_dm',
              userId: (app as any).sessionDiscordId,
              adminUser: 'admin',
              type: (app as any).type,
              careerType: (app as any).careerType
            })
          })
        } catch (error) {
          console.error('Failed to send acceptance DM:', error)
        }
      } else if (status === 'declined') {
        // Send decline DM
        try {
          await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:8000'}/api/bot`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'send_decline_dm',
              userId: (app as any).sessionDiscordId,
              adminUser: 'admin'
            })
          })
        } catch (error) {
          console.error('Failed to send decline DM:', error)
        }
      }
    }
    
    // Log the status change
    await logAuditEvent({
      action: 'CAREER_APPLICATION_STATUS_CHANGED',
      adminUser: 'admin',
      targetId: id,
      targetType: 'application',
      details: { oldStatus: (app as any)?.status, newStatus: status, careerType: (app as any)?.careerType }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating career application:', error)
    return NextResponse.json(
      { error: 'Failed to update career application' },
      { status: 500 }
    )
  }
}
