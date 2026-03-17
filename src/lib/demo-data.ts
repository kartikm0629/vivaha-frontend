/**
 * demo-data.ts
 * Realistic mock data for the Vivaha demo mode.
 * Used when DEMO_MODE is active — no backend required.
 * Data represents a real Indian wedding scenario.
 */

import type { User } from '@/types/auth.types'
import type { Wedding, WeddingStats } from '@/types/wedding.types'
import type { Guest } from '@/types/guest.types'
import type { Task } from '@/types/task.types'
import type { WeddingEvent } from '@/types/event.types'
import type { Expense, BudgetSummary } from '@/types/budget.types'

export const DEMO_WEDDING_ID = 'demo-wedding-priya-arjun'
export const DEMO_PLANNER_WEDDING_ID = 'demo-planner-sharma-wedding'

// ─── Users ───────────────────────────────────────────────────
export const DEMO_COUPLE_USER: User = {
  id: 'demo-user-couple',
  name: 'Priya Sharma',
  email: 'priya@demo.vivaha.app',
  accountType: 'couple',
  plan: 'free',
  createdAt: '2025-01-15T10:00:00Z',
}

export const DEMO_PLANNER_USER: User = {
  id: 'demo-user-planner',
  name: 'Ananya Mehta',
  email: 'ananya@demo.vivaha.app',
  accountType: 'planner',
  plan: 'pro',
  createdAt: '2024-11-01T10:00:00Z',
}

// ─── Wedding ──────────────────────────────────────────────────
export const DEMO_WEDDING: Wedding = {
  id: DEMO_WEDDING_ID,
  name: 'Priya & Arjun',
  date: new Date(Date.now() + 47 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  city: 'Mumbai',
  coupleNames: 'Priya Sharma & Arjun Kapoor',
  createdAt: '2025-01-15T10:00:00Z',
  updatedAt: '2025-03-10T14:00:00Z',
}

export const DEMO_WEDDING_STATS: WeddingStats = {
  guestCount: 247,
  tasksPending: 12,
  budgetTotal: 1800000,
  budgetSpent: 1240000,
  daysUntilWedding: 47,
}

// ─── Guests ───────────────────────────────────────────────────
export const DEMO_GUESTS: Guest[] = [
  { id: 'g1',  weddingId: DEMO_WEDDING_ID, name: 'Ramesh Sharma',     group: 'bride_family',  phone: '+91 98200 11111', email: 'ramesh@example.com', rsvpStatus: 'confirmed', notes: 'Bride\'s father', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g2',  weddingId: DEMO_WEDDING_ID, name: 'Sunita Sharma',     group: 'bride_family',  phone: '+91 98200 11112', rsvpStatus: 'confirmed', notes: 'Bride\'s mother', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g3',  weddingId: DEMO_WEDDING_ID, name: 'Vikram Kapoor',     group: 'groom_family',  phone: '+91 98200 22221', rsvpStatus: 'confirmed', notes: 'Groom\'s father', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g4',  weddingId: DEMO_WEDDING_ID, name: 'Meera Kapoor',      group: 'groom_family',  phone: '+91 98200 22222', rsvpStatus: 'confirmed', notes: 'Groom\'s mother', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g5',  weddingId: DEMO_WEDDING_ID, name: 'Rohit Sharma',      group: 'bride_family',  phone: '+91 98200 11113', rsvpStatus: 'confirmed', notes: 'Bride\'s brother', createdAt: '2025-01-21T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g6',  weddingId: DEMO_WEDDING_ID, name: 'Anjali Kapoor',     group: 'groom_family',  phone: '+91 98200 22223', rsvpStatus: 'confirmed', notes: 'Groom\'s sister', createdAt: '2025-01-21T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g7',  weddingId: DEMO_WEDDING_ID, name: 'Deepak Verma',      group: 'friends',       phone: '+91 98200 33331', rsvpStatus: 'confirmed', createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g8',  weddingId: DEMO_WEDDING_ID, name: 'Kavita Patel',      group: 'friends',       phone: '+91 98200 33332', rsvpStatus: 'maybe',     createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g9',  weddingId: DEMO_WEDDING_ID, name: 'Suresh Nair',       group: 'friends',       phone: '+91 98200 33333', rsvpStatus: 'pending',   createdAt: '2025-01-23T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g10', weddingId: DEMO_WEDDING_ID, name: 'Pooja Gupta',       group: 'friends',       phone: '+91 98200 33334', rsvpStatus: 'confirmed', createdAt: '2025-01-23T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g11', weddingId: DEMO_WEDDING_ID, name: 'Nikhil Mehta',      group: 'friends',       phone: '+91 98200 33335', rsvpStatus: 'declined',  createdAt: '2025-01-24T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g12', weddingId: DEMO_WEDDING_ID, name: 'Aditi Singh',       group: 'friends',       phone: '+91 98200 33336', rsvpStatus: 'confirmed', createdAt: '2025-01-24T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g13', weddingId: DEMO_WEDDING_ID, name: 'Manoj Tiwari',      group: 'bride_family',  phone: '+91 98200 11114', rsvpStatus: 'confirmed', notes: 'Mama ji', createdAt: '2025-01-25T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g14', weddingId: DEMO_WEDDING_ID, name: 'Rekha Tiwari',      group: 'bride_family',  phone: '+91 98200 11115', rsvpStatus: 'confirmed', createdAt: '2025-01-25T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g15', weddingId: DEMO_WEDDING_ID, name: 'Sanjay Kapoor',     group: 'groom_family',  phone: '+91 98200 22224', rsvpStatus: 'pending',   notes: 'Chacha ji', createdAt: '2025-01-25T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g16', weddingId: DEMO_WEDDING_ID, name: 'Nisha Reddy',       group: 'friends',       phone: '+91 98200 33337', rsvpStatus: 'confirmed', createdAt: '2025-01-26T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g17', weddingId: DEMO_WEDDING_ID, name: 'Rahul Joshi',       group: 'general',       phone: '+91 98200 44441', rsvpStatus: 'pending',   createdAt: '2025-01-26T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'g18', weddingId: DEMO_WEDDING_ID, name: 'Seema Agarwal',     group: 'general',       phone: '+91 98200 44442', rsvpStatus: 'maybe',     createdAt: '2025-01-27T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
]

// ─── Events ───────────────────────────────────────────────────
const weddingDate = DEMO_WEDDING.date
const d = (offset: number) => {
  const date = new Date(weddingDate)
  date.setDate(date.getDate() + offset)
  return date.toISOString().split('T')[0]
}

export const DEMO_EVENTS: WeddingEvent[] = [
  { id: 'e1', weddingId: DEMO_WEDDING_ID, name: 'Mehendi',   type: 'mehendi',   date: d(-3), time: '16:00', venue: 'Sharma Residence, Juhu',         description: 'Mehendi ceremony with dhol and folk music. Catered dinner for 80 guests.', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
  { id: 'e2', weddingId: DEMO_WEDDING_ID, name: 'Haldi',     type: 'haldi',     date: d(-2), time: '10:00', venue: 'Sharma Residence, Juhu',         description: 'Morning haldi with close family only.', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
  { id: 'e3', weddingId: DEMO_WEDDING_ID, name: 'Sangeet',   type: 'sangeet',   date: d(-1), time: '19:00', venue: 'Grand Hyatt Mumbai Ballroom',    description: 'Full sangeet programme with choreographed performances from both families.', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
  { id: 'e4', weddingId: DEMO_WEDDING_ID, name: 'Wedding Ceremony', type: 'ceremony', date: d(0),  time: '11:00', venue: 'ISKCON Juhu Temple',   description: 'Wedding mandap with pandit. Fire rituals and pheras.', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
  { id: 'e5', weddingId: DEMO_WEDDING_ID, name: 'Reception', type: 'reception', date: d(1),  time: '19:30', venue: 'The Leela Hotel Mumbai',        description: 'Grand reception dinner for 247 guests. Live orchestra and DJ.', createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-20T10:00:00Z' },
]

// ─── Tasks ────────────────────────────────────────────────────
export const DEMO_TASKS: Task[] = [
  { id: 't1',  weddingId: DEMO_WEDDING_ID, title: 'Finalise wedding invitation card design',         status: 'completed', priority: 'high',   dueDate: d(-30), createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-02-15T10:00:00Z' },
  { id: 't2',  weddingId: DEMO_WEDDING_ID, title: 'Send invitations to all 247 guests',             status: 'completed', priority: 'high',   dueDate: d(-20), createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-02-20T10:00:00Z' },
  { id: 't3',  weddingId: DEMO_WEDDING_ID, title: 'Book Grand Hyatt for sangeet',                   status: 'completed', priority: 'high',   dueDate: d(-60), createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-01-25T10:00:00Z' },
  { id: 't4',  weddingId: DEMO_WEDDING_ID, title: 'Confirm menu with caterer Zaika Events',         status: 'completed', priority: 'high',   dueDate: d(-15), createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-03-01T10:00:00Z' },
  { id: 't5',  weddingId: DEMO_WEDDING_ID, title: 'Bridal lehenga fitting — 2nd round',             status: 'completed', priority: 'medium', dueDate: d(-10), createdAt: '2025-01-21T10:00:00Z', updatedAt: '2025-03-05T10:00:00Z' },
  { id: 't6',  weddingId: DEMO_WEDDING_ID, title: 'Collect outstanding payments from guests',       status: 'pending',   priority: 'medium', dueDate: d(-7),  createdAt: '2025-01-21T10:00:00Z', updatedAt: '2025-01-21T10:00:00Z' },
  { id: 't7',  weddingId: DEMO_WEDDING_ID, title: 'Finalise sangeet performance choreography',      status: 'in_progress', priority: 'medium', dueDate: d(-5), createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z' },
  { id: 't8',  weddingId: DEMO_WEDDING_ID, title: 'Coordinate hotel rooms for outstation guests',   status: 'pending',   priority: 'high',   dueDate: d(-3),  createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-01-22T10:00:00Z' },
  { id: 't9',  weddingId: DEMO_WEDDING_ID, title: 'Pick up shagun envelopes from printing press',   status: 'pending',   priority: 'low',    dueDate: d(-2),  createdAt: '2025-01-23T10:00:00Z', updatedAt: '2025-01-23T10:00:00Z' },
  { id: 't10', weddingId: DEMO_WEDDING_ID, title: 'Call photographer for shot list review',         status: 'in_progress', priority: 'medium', dueDate: d(-1), createdAt: '2025-01-23T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z' },
  { id: 't11', weddingId: DEMO_WEDDING_ID, title: 'Arrange transport for baarat procession',        status: 'pending',   priority: 'high',   dueDate: d(-1),  createdAt: '2025-01-24T10:00:00Z', updatedAt: '2025-01-24T10:00:00Z' },
  { id: 't12', weddingId: DEMO_WEDDING_ID, title: 'Final headcount for dinner seating',             status: 'pending',   priority: 'medium', dueDate: d(0),   createdAt: '2025-01-24T10:00:00Z', updatedAt: '2025-01-24T10:00:00Z' },
  { id: 't13', weddingId: DEMO_WEDDING_ID, title: 'Pack for honeymoon — Maldives',                  status: 'pending',   priority: 'low',    dueDate: d(2),   createdAt: '2025-01-25T10:00:00Z', updatedAt: '2025-01-25T10:00:00Z' },
  { id: 't14', weddingId: DEMO_WEDDING_ID, title: 'Order mithai boxes for baraat',                  status: 'completed', priority: 'medium', dueDate: d(-8),  createdAt: '2025-01-25T10:00:00Z', updatedAt: '2025-03-08T10:00:00Z' },
  { id: 't15', weddingId: DEMO_WEDDING_ID, title: 'Prepare wedding programme booklet',              status: 'pending',   priority: 'low',    dueDate: d(-2),  createdAt: '2025-01-26T10:00:00Z', updatedAt: '2025-01-26T10:00:00Z' },
]

// ─── Budget ───────────────────────────────────────────────────
export const DEMO_EXPENSES: Expense[] = [
  { id: 'b1',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat1', vendorName: 'The Leela Hotel Mumbai',      amount: 500000, amountPaid: 250000, status: 'advance_paid', dueDate: d(-5),  notes: 'Reception hall + catering',   createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'b2',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat1', vendorName: 'Grand Hyatt Mumbai',          amount: 350000, amountPaid: 175000, status: 'advance_paid', dueDate: d(-1),  notes: 'Sangeet venue',               createdAt: '2025-01-20T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'b3',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat2', vendorName: 'Zaika Events Catering',       amount: 280000, amountPaid: 140000, status: 'advance_paid', dueDate: d(-3),  notes: '247 pax, 5 course menu',      createdAt: '2025-01-21T10:00:00Z', updatedAt: '2025-02-10T10:00:00Z' },
  { id: 'b4',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat3', vendorName: 'Lens & Light Photography',    amount: 180000, amountPaid: 90000,  status: 'advance_paid', dueDate: d(-2),  notes: 'Wedding + reception photos',  createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-02-15T10:00:00Z' },
  { id: 'b5',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat3', vendorName: 'CineCraft Videography',       amount: 120000, amountPaid: 60000,  status: 'advance_paid', dueDate: d(-2),  notes: 'Cinematic wedding film',      createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-02-15T10:00:00Z' },
  { id: 'b6',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat4', vendorName: 'Floral Dreams Decor',         amount: 160000, amountPaid: 80000,  status: 'advance_paid', dueDate: d(-3),  notes: 'All venues decoration',       createdAt: '2025-01-23T10:00:00Z', updatedAt: '2025-02-20T10:00:00Z' },
  { id: 'b7',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat5', vendorName: 'Sabyasachi Boutique',         amount: 220000, amountPaid: 220000, status: 'paid',        dueDate: d(-20), notes: 'Bridal lehenga',              createdAt: '2025-01-24T10:00:00Z', updatedAt: '2025-02-25T10:00:00Z' },
  { id: 'b8',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat5', vendorName: 'Manyavar Groom Collection',   amount: 85000,  amountPaid: 85000,  status: 'paid',        dueDate: d(-20), notes: 'Sherwani + accessories',      createdAt: '2025-01-24T10:00:00Z', updatedAt: '2025-02-25T10:00:00Z' },
  { id: 'b9',  weddingId: DEMO_WEDDING_ID, categoryId: 'cat6', vendorName: 'Rhythm DJ Services',          amount: 65000,  amountPaid: 32500,  status: 'advance_paid', dueDate: d(-1),  notes: 'Sangeet + reception DJ',      createdAt: '2025-01-25T10:00:00Z', updatedAt: '2025-03-01T10:00:00Z' },
  { id: 'b10', weddingId: DEMO_WEDDING_ID, categoryId: 'cat6', vendorName: 'Royal Dhol & Folk Band',      amount: 40000,  amountPaid: 0,      status: 'pending',     dueDate: d(-3),  notes: 'Mehendi ceremony',            createdAt: '2025-01-25T10:00:00Z', updatedAt: '2025-01-25T10:00:00Z' },
  { id: 'b11', weddingId: DEMO_WEDDING_ID, categoryId: 'cat7', vendorName: 'Mehendi by Pooja',            amount: 25000,  amountPaid: 12500,  status: 'advance_paid', dueDate: d(-3),  notes: 'Bridal + family mehendi',     createdAt: '2025-01-26T10:00:00Z', updatedAt: '2025-03-01T10:00:00Z' },
  { id: 'b12', weddingId: DEMO_WEDDING_ID, categoryId: 'cat7', vendorName: 'Shaadi Makeup Studio',        amount: 55000,  amountPaid: 27500,  status: 'advance_paid', dueDate: d(-3),  notes: 'Bridal makeup all 3 days',    createdAt: '2025-01-26T10:00:00Z', updatedAt: '2025-03-01T10:00:00Z' },
  { id: 'b13', weddingId: DEMO_WEDDING_ID, categoryId: 'cat8', vendorName: 'VIP Luxury Transport',        amount: 45000,  amountPaid: 0,      status: 'overdue',     dueDate: d(-10), notes: 'Baraat + airport transfers',  createdAt: '2025-01-27T10:00:00Z', updatedAt: '2025-01-27T10:00:00Z' },
  { id: 'b14', weddingId: DEMO_WEDDING_ID, categoryId: 'cat9', vendorName: 'Sweets & Mithai Co.',         amount: 30000,  amountPaid: 30000,  status: 'paid',        dueDate: d(-15), notes: 'Baraat mithai + return gifts', createdAt: '2025-01-27T10:00:00Z', updatedAt: '2025-02-28T10:00:00Z' },
]

export const DEMO_BUDGET_SUMMARY: BudgetSummary = {
  totalBudget: 1800000,
  totalSpent: 2155000,
  totalPaid: 1147500,
  totalPending: 107500,
  bufferAmount: 180000,
  categories: [
    { id: 'cat1', weddingId: 'demo-wedding-priya-arjun', name: 'Venue',       allocatedAmount: 900000,  spent: 850000 },
    { id: 'cat2', weddingId: 'demo-wedding-priya-arjun', name: 'Catering',    allocatedAmount: 300000,  spent: 280000 },
    { id: 'cat3', weddingId: 'demo-wedding-priya-arjun', name: 'Photography', allocatedAmount: 320000,  spent: 300000 },
    { id: 'cat4', weddingId: 'demo-wedding-priya-arjun', name: 'Decor',       allocatedAmount: 180000,  spent: 160000 },
    { id: 'cat5', weddingId: 'demo-wedding-priya-arjun', name: 'Attire',      allocatedAmount: 300000,  spent: 305000 },
    { id: 'cat6', weddingId: 'demo-wedding-priya-arjun', name: 'Music',       allocatedAmount: 110000,  spent: 105000 },
    { id: 'cat7', weddingId: 'demo-wedding-priya-arjun', name: 'Beauty',      allocatedAmount: 80000,   spent: 80000  },
    { id: 'cat8', weddingId: 'demo-wedding-priya-arjun', name: 'Transport',   allocatedAmount: 50000,   spent: 45000  },
    { id: 'cat9', weddingId: 'demo-wedding-priya-arjun', name: 'Gifts',       allocatedAmount: 60000,   spent: 30000  },
  ],
}

// ─── Planner weddings ─────────────────────────────────────────
export const DEMO_PLANNER_WEDDINGS = [
  {
    id: 'pw1', name: 'Sharma × Kapoor', coupleNames: 'Priya Sharma & Arjun Kapoor',
    date: new Date(Date.now() + 47 * 86400000).toISOString().split('T')[0],
    city: 'Mumbai', status: 'active' as const, guestCount: 247, budgetTotal: 1800000,
    tasksCompleted: 5, tasksTotal: 15, createdAt: '2025-01-15T10:00:00Z',
  },
  {
    id: 'pw2', name: 'Verma × Singh', coupleNames: 'Divya Verma & Kabir Singh',
    date: new Date(Date.now() + 92 * 86400000).toISOString().split('T')[0],
    city: 'Delhi', status: 'upcoming' as const, guestCount: 320, budgetTotal: 2400000,
    tasksCompleted: 2, tasksTotal: 20, createdAt: '2025-02-01T10:00:00Z',
  },
  {
    id: 'pw3', name: 'Patel × Mehta', coupleNames: 'Riya Patel & Dev Mehta',
    date: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0],
    city: 'Ahmedabad', status: 'completed' as const, guestCount: 180, budgetTotal: 1200000,
    tasksCompleted: 22, tasksTotal: 22, createdAt: '2024-10-01T10:00:00Z',
  },
]
