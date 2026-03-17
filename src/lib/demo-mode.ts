'use client'
/**
 * demo-mode.ts
 * Intercepts every API call and returns mock data when demo mode is active.
 *
 * Activate: visit /?demo=couple or /?demo=planner
 * Deactivate: visit /?demo=off or clear localStorage
 *
 * How it works: patches the api-client's axios instance with response
 * interceptors that match URL patterns and return mock data before the
 * request reaches the network. Nothing touches the real backend.
 */

import {
  DEMO_COUPLE_USER, DEMO_PLANNER_USER,
  DEMO_WEDDING, DEMO_WEDDING_STATS, DEMO_WEDDING_ID,
  DEMO_GUESTS, DEMO_TASKS, DEMO_EVENTS, DEMO_EXPENSES,
  DEMO_BUDGET_SUMMARY, DEMO_PLANNER_WEDDINGS,
} from './demo-data'

export type DemoRole = 'couple' | 'planner' | null

const STORAGE_KEY = 'vivaha-demo-mode'

export function getDemoRole(): DemoRole {
  if (typeof window === 'undefined') return null
  return (localStorage.getItem(STORAGE_KEY) as DemoRole) ?? null
}

export function setDemoRole(role: DemoRole) {
  if (typeof window === 'undefined') return
  if (role) {
    localStorage.setItem(STORAGE_KEY, role)
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}

export function isDemoActive(): boolean {
  return getDemoRole() !== null
}

/** Returns mock data for a given API URL + method, or null if no match */
export function getMockResponse(url: string, method: string = 'GET'): unknown | null {
  const role = getDemoRole()
  if (!role) return null

  const user = role === 'planner' ? DEMO_PLANNER_USER : DEMO_COUPLE_USER
  const m = method.toUpperCase()

  // ── Auth ──────────────────────────────────────────────────────
  if (url === '/auth/me' && m === 'GET')                     return user
  if (url === '/auth/login' && m === 'POST')                 return { user, token: 'demo-token' }
  if (url === '/auth/signup' && m === 'POST')                return { user }
  if (url === '/auth/logout' && m === 'POST')                return {}
  if (url === '/auth/forgot-password' && m === 'POST')       return {}

  // ── Weddings ─────────────────────────────────────────────────
  if (url === '/weddings' && m === 'GET')                    return [DEMO_WEDDING]
  if (url.match(/^\/weddings\/[^/]+$/) && m === 'GET')       return DEMO_WEDDING
  if (url.match(/^\/weddings\/[^/]+\/stats$/))               return DEMO_WEDDING_STATS
  if (url === '/weddings' && m === 'POST')                   return DEMO_WEDDING

  // ── Guests ───────────────────────────────────────────────────
  if (url.match(/\/guests$/) && m === 'GET')                 return DEMO_GUESTS
  if (url.match(/\/guests$/) && m === 'POST')                return { ...DEMO_GUESTS[0], id: `g-${Date.now()}` }
  if (url.match(/\/guests\/[^/]+$/) && (m === 'PUT' || m === 'PATCH')) {
    const id = url.split('/').pop()
    return DEMO_GUESTS.find(g => g.id === id) ?? DEMO_GUESTS[0]
  }
  if (url.match(/\/guests\/[^/]+$/) && m === 'DELETE')       return {}

  // ── Tasks ────────────────────────────────────────────────────
  if (url.match(/\/tasks$/) && m === 'GET')                  return DEMO_TASKS
  if (url.match(/\/tasks$/) && m === 'POST')                 return { ...DEMO_TASKS[0], id: `t-${Date.now()}`, title: 'New task', status: 'pending' }
  if (url.match(/\/tasks\/[^/]+$/) && (m === 'PUT' || m === 'PATCH')) {
    const id = url.split('/').pop()
    return DEMO_TASKS.find(t => t.id === id) ?? DEMO_TASKS[0]
  }
  if (url.match(/\/tasks\/[^/]+$/) && m === 'DELETE')        return {}

  // ── Events ───────────────────────────────────────────────────
  if (url.match(/\/events$/) && m === 'GET')                 return DEMO_EVENTS
  if (url.match(/\/events$/) && m === 'POST')                return { ...DEMO_EVENTS[0], id: `e-${Date.now()}` }
  if (url.match(/\/events\/[^/]+$/) && (m === 'PUT' || m === 'PATCH')) {
    const id = url.split('/').pop()
    return DEMO_EVENTS.find(e => e.id === id) ?? DEMO_EVENTS[0]
  }
  if (url.match(/\/events\/[^/]+$/) && m === 'DELETE')       return {}

  // ── Budget ───────────────────────────────────────────────────
  if (url.match(/\/expenses$/) && m === 'GET')               return DEMO_EXPENSES
  if (url.match(/\/budget\/summary$/))                       return DEMO_BUDGET_SUMMARY
  if (url.match(/\/expenses$/) && m === 'POST')              return { ...DEMO_EXPENSES[0], id: `b-${Date.now()}` }
  if (url.match(/\/expenses\/[^/]+$/) && (m === 'PUT' || m === 'PATCH')) return DEMO_EXPENSES[0]
  if (url.match(/\/expenses\/[^/]+$/) && m === 'DELETE')     return {}

  // ── Members ──────────────────────────────────────────────────
  if (url.match(/\/members$/) && m === 'GET') return [
    { id: 'm1', userId: 'demo-user-couple', name: 'Priya Sharma', email: 'priya@demo.vivaha.app', role: 'couple',  joinedAt: '2025-01-15T10:00:00Z' },
    { id: 'm2', userId: 'm2', name: 'Arjun Kapoor',   email: 'arjun@demo.vivaha.app',   role: 'couple',  joinedAt: '2025-01-15T10:00:00Z' },
    { id: 'm3', userId: 'm3', name: 'Rohit Sharma',   email: 'rohit@demo.vivaha.app',   role: 'family',  joinedAt: '2025-01-20T10:00:00Z' },
    { id: 'm4', userId: 'm4', name: 'Ananya Mehta',   email: 'ananya@demo.vivaha.app',  role: 'planner', joinedAt: '2025-01-18T10:00:00Z' },
  ]
  if (url.match(/\/invites$/) && m === 'GET')               return []
  if (url.match(/\/invites$/) && m === 'POST')              return { id: `inv-${Date.now()}`, token: 'demo-token-123', inviteUrl: 'http://localhost:3000/invite/demo-token-123', role: 'family', status: 'pending', expiresAt: new Date(Date.now() + 7 * 86400000).toISOString() }
  if (url.match(/\/members\/[^/]+$/) && m === 'DELETE')     return {}

  // ── Shagun ───────────────────────────────────────────────────
  if (url.match(/\/shagun$/) && m === 'GET') return [
    { id: 's1', weddingId: DEMO_WEDDING_ID, guestName: 'Ramesh Sharma',   ceremony: 'Wedding',  amount: 51000, giftDescription: '',    createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 's2', weddingId: DEMO_WEDDING_ID, guestName: 'Vikram Kapoor',   ceremony: 'Wedding',  amount: 51000, giftDescription: '',    createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 's3', weddingId: DEMO_WEDDING_ID, guestName: 'Manoj Tiwari',    ceremony: 'Mehendi',  amount: 11000, giftDescription: '',    createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 's4', weddingId: DEMO_WEDDING_ID, guestName: 'Deepak Verma',    ceremony: 'Sangeet',  amount: 5100,  giftDescription: '',    createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 's5', weddingId: DEMO_WEDDING_ID, guestName: 'Sanjay Kapoor',   ceremony: 'Wedding',  amount: 21000, giftDescription: 'Gold necklace set', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
  ]

  // ── Accommodation ─────────────────────────────────────────────
  if (url.match(/\/accommodation$/) && m === 'GET') return [
    { id: 'a1', weddingId: DEMO_WEDDING_ID, guestName: 'Vikram Kapoor',  hotelName: 'The Leela Hotel', roomNumber: '302', checkIn: d(-2), checkOut: d(2), notes: 'Sea facing room', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 'a2', weddingId: DEMO_WEDDING_ID, guestName: 'Meera Kapoor',   hotelName: 'The Leela Hotel', roomNumber: '303', checkIn: d(-2), checkOut: d(2), notes: 'Adjacent to 302', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 'a3', weddingId: DEMO_WEDDING_ID, guestName: 'Sanjay Kapoor',  hotelName: 'The Leela Hotel', roomNumber: '304', checkIn: d(-1), checkOut: d(1), notes: '', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 'a4', weddingId: DEMO_WEDDING_ID, guestName: 'Deepak Verma',   hotelName: 'Taj Lands End',   roomNumber: '201', checkIn: d(-1), checkOut: d(1), notes: '', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 'a5', weddingId: DEMO_WEDDING_ID, guestName: 'Pooja Gupta',    hotelName: 'Taj Lands End',   roomNumber: '202', checkIn: d(-1), checkOut: d(1), notes: '', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
  ]

  // ── Notifications ─────────────────────────────────────────────
  if (url.match(/\/notifications$/))                         return []

  // ── Activity ─────────────────────────────────────────────────
  if (url.match(/\/activity$/)) return [
    { id: 'ac1', weddingId: DEMO_WEDDING_ID, userId: 'demo-user-couple', userName: 'Priya', action: 'guest_added',    description: 'Priya added Nisha Reddy to the guest list', createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
    { id: 'ac2', weddingId: DEMO_WEDDING_ID, userId: 'demo-user-couple', userName: 'Arjun', action: 'task_completed', description: 'Arjun marked "Order mithai boxes for baraat" as done', createdAt: new Date(Date.now() - 5 * 3600000).toISOString() },
    { id: 'ac3', weddingId: DEMO_WEDDING_ID, userId: 'm4',               userName: 'Ananya', action: 'expense_added', description: 'Ananya added Floral Dreams Decor — ₹1,60,000', createdAt: new Date(Date.now() - 24 * 3600000).toISOString() },
    { id: 'ac4', weddingId: DEMO_WEDDING_ID, userId: 'demo-user-couple', userName: 'Priya', action: 'event_updated',  description: 'Priya updated Sangeet venue to Grand Hyatt Ballroom', createdAt: new Date(Date.now() - 36 * 3600000).toISOString() },
    { id: 'ac5', weddingId: DEMO_WEDDING_ID, userId: 'demo-user-couple', userName: 'Arjun', action: 'guest_updated',  description: 'Arjun confirmed RSVP for Kavita Patel', createdAt: new Date(Date.now() - 48 * 3600000).toISOString() },
  ]

  // ── Planner endpoints ─────────────────────────────────────────
  if (url === '/planner/weddings' && m === 'GET')            return DEMO_PLANNER_WEDDINGS
  if (url === '/planner/weddings' && m === 'POST')           return DEMO_PLANNER_WEDDINGS[0]
  if (url === '/planner/clients')                            return []
  if (url === '/planner/team')                               return []
  if (url === '/planner/analytics')                          return {
    totalWeddings: 3, activeWeddings: 1, completedWeddings: 1, totalRevenue: 5400000,
    monthlyRevenue: 180000, averageBudget: 1800000, totalClients: 3, taskCompletionRate: 78,
    revenueByMonth: [
      { month: 'Oct', amount: 120000 }, { month: 'Nov', amount: 90000 },
      { month: 'Dec', amount: 160000 }, { month: 'Jan', amount: 180000 },
      { month: 'Feb', amount: 140000 }, { month: 'Mar', amount: 180000 },
    ],
    weddingsByStatus: [{ status: 'active', count: 1 }, { status: 'upcoming', count: 1 }, { status: 'completed', count: 1 }],
  }
  if (url === '/planner/reports')                            return []

  // ── Vendors ───────────────────────────────────────────────────
  if (url.match(/\/vendors$/) && m === 'GET') return [
    { id: 'v1', weddingId: DEMO_WEDDING_ID, name: 'Zaika Events Catering',    category: 'caterer',      contactName: 'Raj Malhotra', phone: '+91 98200 55551', email: 'raj@zaika.com',      notes: 'Confirmed for all 5 events', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
    { id: 'v2', weddingId: DEMO_WEDDING_ID, name: 'Lens & Light Photography', category: 'photographer', contactName: 'Aryan Bose',   phone: '+91 98200 55552', email: 'aryan@lenslight.in',  notes: 'Shot list shared', createdAt: '2025-01-21T10:00:00Z', updatedAt: '2025-01-21T10:00:00Z' },
    { id: 'v3', weddingId: DEMO_WEDDING_ID, name: 'Floral Dreams Decor',      category: 'decorator',    contactName: 'Priti Shah',   phone: '+91 98200 55553', email: 'priti@floraldreams.in', notes: 'Mood board approved', createdAt: '2025-01-21T10:00:00Z', updatedAt: '2025-01-21T10:00:00Z' },
    { id: 'v4', weddingId: DEMO_WEDDING_ID, name: 'CineCraft Videography',    category: 'videographer', contactName: 'Kishore K',    phone: '+91 98200 55554', email: 'k@cinecraft.com',     notes: '', createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-01-22T10:00:00Z' },
    { id: 'v5', weddingId: DEMO_WEDDING_ID, name: 'VIP Luxury Transport',     category: 'transport',    contactName: 'Mohan Das',    phone: '+91 98200 55555', email: 'mohan@viptr.com',     notes: 'Payment overdue!', createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-01-22T10:00:00Z' },
  ]

  // Catch-all for unmatched mutations — return empty success
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(m)) return {}

  return null
}

// Helper also used in demo-data.ts
function d(offset: number): string {
  const date = new Date(new Date(Date.now() + 47 * 86400000).toISOString().split('T')[0])
  date.setDate(date.getDate() + offset)
  return date.toISOString().split('T')[0]
}
