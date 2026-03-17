export type TemplateType = 'checklist' | 'event_plan' | 'vendor_list' | 'budget'

export interface TemplateItem {
  id: string
  title: string
  description?: string
  dueOffsetDays?: number  // days before wedding date
  category?: string
  isRequired?: boolean
}

export interface Template {
  id: string
  name: string
  description: string
  type: TemplateType
  eventType?: string    // 'mehendi' | 'sangeet' | 'ceremony' etc.
  items: TemplateItem[]
  isBuiltIn: boolean
  createdBy?: string
  createdAt: string
  updatedAt: string
}

export interface CreateTemplatePayload {
  name: string
  description: string
  type: TemplateType
  eventType?: string
  items: Omit<TemplateItem, 'id'>[]
}

export interface ApplyTemplatePayload {
  templateId: string
  weddingId: string
  targetDate?: string  // anchor date for dueOffsetDays
}

export const TEMPLATE_TYPE_LABELS: Record<TemplateType, string> = {
  checklist:    'Checklist',
  event_plan:   'Event Plan',
  vendor_list:  'Vendor List',
  budget:       'Budget Plan',
}

export const TEMPLATE_TYPE_COLORS: Record<TemplateType, string> = {
  checklist:   'var(--info)',
  event_plan:  'var(--accent-primary)',
  vendor_list: 'var(--success)',
  budget:      'var(--warning)',
}

// Built-in Indian wedding templates
export const BUILT_IN_TEMPLATES: Template[] = [
  {
    id: 'tpl-mehendi-checklist',
    name: 'Mehendi Ceremony Checklist',
    description: 'Complete planning checklist for the mehendi ceremony.',
    type: 'checklist',
    eventType: 'mehendi',
    isBuiltIn: true,
    createdAt: '', updatedAt: '',
    items: [
      { id: '1', title: 'Book mehendi artist', dueOffsetDays: -60, isRequired: true },
      { id: '2', title: 'Finalise guest list for mehendi', dueOffsetDays: -30 },
      { id: '3', title: 'Arrange music / DJ for mehendi', dueOffsetDays: -30 },
      { id: '4', title: 'Order mehendi cones (DIY guests)', dueOffsetDays: -7 },
      { id: '5', title: 'Set up seating and decor', dueOffsetDays: -1 },
      { id: '6', title: 'Prepare favours / return gifts', dueOffsetDays: -3 },
    ],
  },
  {
    id: 'tpl-sangeet-checklist',
    name: 'Sangeet Night Checklist',
    description: 'Full checklist for planning the sangeet ceremony.',
    type: 'checklist',
    eventType: 'sangeet',
    isBuiltIn: true,
    createdAt: '', updatedAt: '',
    items: [
      { id: '1', title: 'Book venue', dueOffsetDays: -120, isRequired: true },
      { id: '2', title: 'Hire DJ / live band', dueOffsetDays: -90, isRequired: true },
      { id: '3', title: 'Organise dance rehearsals', dueOffsetDays: -21 },
      { id: '4', title: 'Finalise outfits for sangeet', dueOffsetDays: -30 },
      { id: '5', title: 'Confirm catering menu', dueOffsetDays: -14 },
      { id: '6', title: 'Prepare photo/video backdrop', dueOffsetDays: -7 },
    ],
  },
  {
    id: 'tpl-wedding-master',
    name: 'Wedding Master Checklist',
    description: '12-month planning timeline for the main wedding ceremony.',
    type: 'checklist',
    isBuiltIn: true,
    createdAt: '', updatedAt: '',
    items: [
      { id: '1', title: 'Set wedding date and budget', dueOffsetDays: -365, isRequired: true },
      { id: '2', title: 'Book wedding venue', dueOffsetDays: -300, isRequired: true },
      { id: '3', title: 'Hire wedding photographer', dueOffsetDays: -270, isRequired: true },
      { id: '4', title: 'Book caterer', dueOffsetDays: -240, isRequired: true },
      { id: '5', title: 'Send save-the-dates', dueOffsetDays: -180 },
      { id: '6', title: 'Book accommodation for guests', dueOffsetDays: -150 },
      { id: '7', title: 'Order wedding outfits', dueOffsetDays: -120 },
      { id: '8', title: 'Send formal invitations', dueOffsetDays: -60 },
      { id: '9', title: 'Confirm final guest count', dueOffsetDays: -21 },
      { id: '10', title: 'Final walkthrough with all vendors', dueOffsetDays: -7 },
    ],
  },
  {
    id: 'tpl-vendor-list',
    name: 'Vendor Contact List',
    description: 'Standard list of vendor categories to fill in for your wedding.',
    type: 'vendor_list',
    isBuiltIn: true,
    createdAt: '', updatedAt: '',
    items: [
      { id: '1', title: 'Venue', category: 'venue', isRequired: true },
      { id: '2', title: 'Caterer', category: 'caterer', isRequired: true },
      { id: '3', title: 'Photographer', category: 'photographer', isRequired: true },
      { id: '4', title: 'Videographer', category: 'videographer' },
      { id: '5', title: 'Decorator', category: 'decorator' },
      { id: '6', title: 'Florist', category: 'florist' },
      { id: '7', title: 'Mehendi Artist', category: 'makeup' },
      { id: '8', title: 'Makeup Artist (bride)', category: 'makeup' },
      { id: '9', title: 'DJ / Band', category: 'band' },
      { id: '10', title: 'Transport', category: 'transport' },
    ],
  },
]
