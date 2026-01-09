'use client'

import Link from 'next/link'
import { ArrowRight, Users, Code, Shield, Zap, Award, CheckCircle, ChevronDown, ChevronUp, Sword, Crown, HelpCircle, Terminal } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useState } from 'react'

export default function Home() {
  const { data: session } = useSession()
  const [openFAQ, setOpenFAQ] = useState<string | null>(null)

  const toggleFAQ = (section: string) => {
    setOpenFAQ(openFAQ === section ? null : section)
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center px-4 overflow-hidden">
        {/* 3D Grid Background */}
        <div className="absolute inset-0 -z-10">
          <div className="render-grid"></div>
          <div className="grid-sweep"></div>
          {/* Film grain overlay */}
          <div className="absolute inset-0 opacity-[0.015]" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
          }}></div>
        </div>

        {/* Floating Application Form Panels */}
        <div className="absolute inset-0 -z-5 pointer-events-none">
          {/* Panel 1 - Helper Application */}
          <div className="floating-panel absolute top-16 right-16 w-80 h-40 render-panel opacity-85">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-[#00FF8C] rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-300 font-semibold">Helper Application</span>
            </div>
            <div className="text-sm text-gray-400">Join our staff team as Helper</div>
          </div>

          {/* Panel 3 - Dungeon Carry Application */}
          <div className="floating-panel absolute bottom-32 right-24 w-72 h-40 render-panel opacity-90">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-[#FF6B35] rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-300 font-semibold">Dungeon Carry</span>
            </div>
            <div className="text-sm text-gray-400">Elite dungeon specialist</div>
          </div>

          {/* Panel 4 - Slayer Application */}
          <div className="floating-panel absolute bottom-16 right-8 w-68 h-40 render-panel opacity-85">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-[#FF1744] rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-300 font-semibold">Slayer</span>
            </div>
            <div className="text-sm text-gray-400">Combat specialist</div>
          </div>
        </div>

        {/* Hero Content - Left Side */}
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--bg-panel)] border border-[var(--border-panel)] rounded-full mb-8">
              <div className="w-2 h-2 bg-[var(--accent-green)] rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-[var(--text-secondary)]">Now Hiring</span>
            </div>
            
            <h1 className="render-title text-[var(--text-primary)] mb-6 leading-tight">
              <div>Join</div>
              <div className="pl-8 whitespace-nowrap">
                <span style={{color: 'var(--accent-purple)'}}>FakePixel x Giveaways</span>
              </div>
              <div className="pl-24">Staff Team</div>
            </h1>
            
            <p className="render-subtitle mb-12 max-w-lg">
              Become part of something extraordinary. Build the future of gaming with our elite team.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href={session ? "/dashboard" : "/auth/login"}>
                <button className="btn-render-primary flex items-center gap-2">
                  {session ? "Dashboard" : "Apply Now"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="#positions">
                <button className="btn-render-secondary">
                  View Positions
                </button>
              </Link>
            </div>
          </div>

          {/* Right side - Animation space */}
          <div className="hidden lg:block relative h-96">
            {/* This space is for the floating panels which are positioned absolutely */}
          </div>
        </div>
      </section>

      {/* Positions Section */}
      <section id="positions" className="py-32 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 fade-in-up">
            <h2 className="render-title mb-4">Open Roles</h2>
            <p className="render-subtitle">Pick your path</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Staff Applications */}
            <Link href={session ? "/dashboard/applications/staff" : "/auth/login"}>
              <div className="render-panel group cursor-pointer fade-in-up relative overflow-hidden border-l-4 border-l-[var(--accent-green)] hover:border-l-[var(--highlight-cyan)] transition-all duration-300">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-green)]/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-[var(--accent-green)] rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider">Staff Team</span>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-1 rounded">1 Role</div>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-3 text-[var(--text-primary)]">Apply for Staff</h3>
                  <p className="text-[var(--text-secondary)] mb-6 leading-relaxed">
                    Join our staff team as Helper. Build the community and create amazing experiences.
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <span className="text-xs bg-[var(--accent-green)]/20 text-[var(--accent-green)] px-2 py-1 rounded">Helper</span>
                    </div>
                    <div className="flex items-center text-[var(--accent-cyan)] font-medium group-hover:translate-x-1 transition-transform">
                      Apply <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>

            {/* Career Applications */}
            <Link href={session ? "/dashboard/applications/career" : "/auth/login"}>
              <div className="render-panel group cursor-pointer fade-in-up relative overflow-hidden border-l-4 border-l-[#FF6B35] hover:border-l-[var(--highlight-cyan)] transition-all duration-300" style={{animationDelay: '0.1s'}}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6B35]/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-[#FF6B35] rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider">Career Team</span>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-1 rounded">2 Roles</div>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-3 text-[var(--text-primary)]">Apply for Career</h3>
                  <p className="text-[var(--text-secondary)] mb-6 leading-relaxed">
                    Join as Slayer or Dungeon Carrier. Elite combat specialists with premium rewards.
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <span className="text-xs bg-[#FF1744]/20 text-[#FF1744] px-2 py-1 rounded">Slayer</span>
                      <span className="text-xs bg-[#FF6B35]/20 text-[#FF6B35] px-2 py-1 rounded">Dungeon Carry</span>
                    </div>
                    <div className="flex items-center text-[var(--accent-cyan)] font-medium group-hover:translate-x-1 transition-transform">
                      Apply <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20 fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--bg-panel)] border border-[var(--border-panel)] rounded-full mb-8">
              <div className="w-2 h-2 bg-[var(--accent-cyan)] rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-[var(--text-secondary)]">Frequently Asked</span>
            </div>
            <h2 className="render-title mb-4">
              Got <span style={{color: 'var(--accent-purple)'}}>Questions?</span>
            </h2>
            <p className="render-subtitle">Everything you need to know about our roles</p>
          </div>

          <div className="grid gap-4 max-w-4xl mx-auto">
            {/* Dungeon Carry FAQ */}
            <div className="render-panel group fade-in-up border-l-4 border-l-[#FF6B35] hover:border-l-[var(--highlight-cyan)] transition-all duration-300">
              <button
                type="button"
                onClick={() => toggleFAQ('dungeon')}
                className="w-full flex items-center justify-between text-left py-2 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-[#FF6B35] rounded-full"></div>
                    <span className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider">Career Role</span>
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)]">Dungeon Carry</h3>
                </div>
                {openFAQ === 'dungeon' ? (
                  <ChevronUp className="w-5 h-5 text-[var(--accent-cyan)] transition-transform duration-300" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[var(--accent-cyan)] transition-transform duration-300" />
                )}
              </button>
              
              <div className={`overflow-hidden transition-all duration-500 ease-in-out ${
                openFAQ === 'dungeon' ? 'max-h-96 opacity-100 mt-6' : 'max-h-0 opacity-0'
              }`}>
                <div className="space-y-4 border-t border-[var(--border-panel)] pt-6">
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[#FF6B35] mb-2 text-sm">What is Dungeon Carrying?</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">Help players complete challenging dungeons and earn rewards through skilled gameplay and teamwork.</p>
                  </div>
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[#FF6B35] mb-2 text-sm">Requirements</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">High skill level in dungeon mechanics, reliable availability, and excellent communication skills.</p>
                  </div>
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[#FF6B35] mb-2 text-sm">What do I get?</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">Competitive compensation, exclusive perks, and recognition within the community.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Slayer FAQ */}
            <div className="render-panel group fade-in-up border-l-4 border-l-[#FF1744] hover:border-l-[var(--highlight-cyan)] transition-all duration-300">
              <button
                type="button"
                onClick={() => toggleFAQ('slayer')}
                className="w-full flex items-center justify-between text-left py-2 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-[#FF1744] rounded-full"></div>
                    <span className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider">Career Role</span>
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)]">Slayer</h3>
                </div>
                {openFAQ === 'slayer' ? (
                  <ChevronUp className="w-5 h-5 text-[var(--accent-cyan)] transition-transform duration-300" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[var(--accent-cyan)] transition-transform duration-300" />
                )}
              </button>
              
              <div className={`overflow-hidden transition-all duration-500 ease-in-out ${
                openFAQ === 'slayer' ? 'max-h-96 opacity-100 mt-6' : 'max-h-0 opacity-0'
              }`}>
                <div className="space-y-4 border-t border-[var(--border-panel)] pt-6">
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[#FF1744] mb-2 text-sm">What is Slayer?</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">Elite combat specialists who help players with challenging boss fights and high-level content.</p>
                  </div>
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[#FF1744] mb-2 text-sm">Requirements</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">Exceptional combat skills, deep game knowledge, and ability to teach others effectively.</p>
                  </div>
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[#FF1744] mb-2 text-sm">Benefits</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">Premium rewards, special recognition, and access to exclusive content and events.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Helper FAQ */}
            <div className="render-panel group fade-in-up border-l-4 border-l-[var(--accent-green)] hover:border-l-[var(--highlight-cyan)] transition-all duration-300">
              <button
                type="button"
                onClick={() => toggleFAQ('helper')}
                className="w-full flex items-center justify-between text-left py-2 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-[var(--accent-green)] rounded-full"></div>
                    <span className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider">Staff Role</span>
                  </div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)]">Helper</h3>
                </div>
                {openFAQ === 'helper' ? (
                  <ChevronUp className="w-5 h-5 text-[var(--accent-cyan)] transition-transform duration-300" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[var(--accent-cyan)] transition-transform duration-300" />
                )}
              </button>
              
              <div className={`overflow-hidden transition-all duration-500 ease-in-out ${
                openFAQ === 'helper' ? 'max-h-96 opacity-100 mt-6' : 'max-h-0 opacity-0'
              }`}>
                <div className="space-y-4 border-t border-[var(--border-panel)] pt-6">
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[var(--accent-green)] mb-2 text-sm">What do Helpers do?</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">Assist community members, answer questions, and maintain a positive environment for all players.</p>
                  </div>
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[var(--accent-green)] mb-2 text-sm">Requirements</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">Excellent communication skills, patience, good knowledge of server rules and mechanics.</p>
                  </div>
                  <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-subtle)]">
                    <h4 className="font-semibold text-[var(--accent-green)] mb-2 text-sm">Time Commitment</h4>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">Flexible schedule with consistent availability to help community members when needed.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
