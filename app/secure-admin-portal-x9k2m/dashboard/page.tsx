'use client'

import { useState, useEffect } from 'react'
import { Shield, Search, Download, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { getAdminToken, setAdminToken, clearAdminToken } from '@/lib/adminAuth'

interface Application {
  id: string
  type: string
  discordUsername: string
  discordId: string
  status: 'Pending Interview' | 'Interview Requested' | 'Accepted' | 'Declined'
  submittedAt: string
  [key: string]: any
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [applications, setApplications] = useState<Application[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [activeTab, setActiveTab] = useState<'all' | 'Pending Interview' | 'Interview Requested' | 'Accepted' | 'Declined'>('all')
  const [loginError, setLoginError] = useState('')

  useEffect(() => {
    // Check if already authenticated
    const token = getAdminToken()
    if (token) {
      setIsAuthenticated(true)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) fetchApplications()
  }, [isAuthenticated])

  const fetchApplications = async () => {
    const response = await fetch('/api/admin/applications')
    const data = await response.json()
    setApplications(data)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        setAdminToken(data.token)
        setIsAuthenticated(true)
      } else {
        setLoginError('Invalid username or password')
      }
    } catch (error) {
      setLoginError('Login failed. Please try again.')
    }
  }

  const handleLogout = () => {
    clearAdminToken()
    setIsAuthenticated(false)
    setUsername('')
    setPassword('')
  }

  const updateStatus = async (id: string, status: string) => {
    await fetch('/api/admin/applications', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    fetchApplications()
  }

  const deleteApplication = async (id: string) => {
    if (!confirm('Delete this application?')) return
    await fetch(`/api/admin/applications?id=${id}`, { method: 'DELETE' })
    fetchApplications()
    setSelectedApp(null)
  }

  const exportToJSON = () => {
    const dataStr = JSON.stringify(applications, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `applications-${Date.now()}.json`
    link.click()
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
        <div className="glass-card max-w-md w-full">
          <Shield className="w-16 h-16 text-discord-blurple mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-center mb-6">Admin Login</h1>
          {loginError && (
            <div className="bg-red-500/20 border border-red-500 text-red-500 px-4 py-3 rounded-lg mb-4">
              {loginError}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-semibold mb-2">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                placeholder="Enter username"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="Enter password"
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full">Login</button>
          </form>
        </div>
      </div>
    )
  }

  const stats = {
    total: applications.length,
    pendingInterview: applications.filter(a => a.status === 'Pending Interview').length,
    interviewRequested: applications.filter(a => a.status === 'Interview Requested').length,
    accepted: applications.filter(a => a.status === 'Accepted').length,
    declined: applications.filter(a => a.status === 'Declined').length,
  }

  const filtered = applications.filter(app => {
    const matchesSearch = app.discordUsername.toLowerCase().includes(searchTerm.toLowerCase())
    if (activeTab === 'all') return matchesSearch
    return matchesSearch && app.status === activeTab
  })

  return (
    <div className="min-h-screen pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Shield className="w-12 h-12 text-discord-blurple" />
            <div>
              <h1 className="text-4xl font-bold">Admin Dashboard</h1>
              <p className="text-gray-400">{stats.total} total applications</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-discord-dark border border-white/10 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-1">Total</p>
            <p className="text-3xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-discord-dark border border-yellow-500/20 rounded-lg p-4">
            <p className="text-yellow-500 text-sm mb-1">Pending Interview</p>
            <p className="text-3xl font-bold text-yellow-500">{stats.pendingInterview}</p>
          </div>
          <div className="bg-discord-dark border border-blue-500/20 rounded-lg p-4">
            <p className="text-blue-500 text-sm mb-1">Interview Requested</p>
            <p className="text-3xl font-bold text-blue-500">{stats.interviewRequested}</p>
          </div>
          <div className="bg-discord-dark border border-green-500/20 rounded-lg p-4">
            <p className="text-green-500 text-sm mb-1">Accepted</p>
            <p className="text-3xl font-bold text-green-500">{stats.accepted}</p>
          </div>
          <div className="bg-discord-dark border border-red-500/20 rounded-lg p-4">
            <p className="text-red-500 text-sm mb-1">Declined</p>
            <p className="text-3xl font-bold text-red-500">{stats.declined}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {(['all', 'Pending Interview', 'Interview Requested', 'Accepted', 'Declined'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? 'bg-discord-blurple text-white'
                  : 'bg-discord-dark text-gray-400 hover:text-white'
              }`}
            >
              {tab ? tab.replace('_', ' ').toUpperCase() : 'ALL'}
            </button>
          ))}
        </div>

        <div className="glass-card mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <button onClick={exportToJSON} className="btn-primary flex items-center gap-2">
              <Download className="w-5 h-5" />
              Export JSON
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            {filtered.map((app) => (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className={`glass-card cursor-pointer transition-all ${
                  selectedApp?.id === app.id ? 'border-discord-blurple' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg">{app.discordUsername}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    app.status === 'Pending Interview' ? 'bg-yellow-500/20 text-yellow-500' :
                    app.status === 'Interview Requested' ? 'bg-blue-500/20 text-blue-500' :
                    app.status === 'Accepted' ? 'bg-green-500/20 text-green-500' :
                    app.status === 'Declined' ? 'bg-red-500/20 text-red-500' :
                    'bg-orange-500/20 text-orange-500'
                  }`}>
                    {app.status ? app.status.replace('_', ' ') : 'Unknown'}
                  </span>
                </div>
                <p className="text-gray-400 text-sm">Type: {app.type}</p>
                <p className="text-gray-400 text-sm">ID: {app.discordId}</p>
                <p className="text-gray-400 text-xs mt-2">
                  {new Date(app.submittedAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          {selectedApp && (
            <div className="glass-card sticky top-24">
              <h2 className="text-2xl font-bold mb-4">Application Details</h2>
              <div className="space-y-3 mb-6">
                {Object.entries(selectedApp).map(([key, value]) => {
                  if (['id', 'status', 'submittedAt', 'updatedAt'].includes(key)) return null
                  return (
                    <div key={key}>
                      <p className="text-sm text-gray-400 capitalize">{key ? key.replace(/([A-Z])/g, ' $1') : ''}</p>
                      <p className="text-white">{value}</p>
                    </div>
                  )
                })}
              </div>
              <div className="space-y-2">
                {selectedApp.type === 'helper' && selectedApp.status === 'Pending Interview' && (
                  <>
                    <button
                      onClick={() => updateStatus(selectedApp.id, 'Interview Requested')}
                      className="btn-primary w-full flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Take for Interview
                    </button>
                    <button
                      onClick={() => updateStatus(selectedApp.id, 'Declined')}
                      className="bg-red-500 hover:bg-red-600 w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors"
                    >
                      <XCircle className="w-5 h-5" />
                      Decline Application
                    </button>
                  </>
                )}
                
                {selectedApp.type === 'helper' && selectedApp.status === 'Interview Requested' && (
                  <>
                    <button
                      onClick={() => updateStatus(selectedApp.id, 'Accepted')}
                      className="bg-green-500 hover:bg-green-600 w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Accept
                    </button>
                    <button
                      onClick={() => updateStatus(selectedApp.id, 'Declined')}
                      className="bg-red-500 hover:bg-red-600 w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors"
                    >
                      <XCircle className="w-5 h-5" />
                      Decline
                    </button>
                  </>
                )}
                
                {(selectedApp.status === 'Accepted' || selectedApp.status === 'Declined') && (
                  <p className="text-gray-400 text-center py-4">Application {selectedApp.status}</p>
                )}
                <button
                  onClick={() => deleteApplication(selectedApp.id)}
                  className="btn-secondary w-full flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-5 h-5" />
                  Delete Application
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
