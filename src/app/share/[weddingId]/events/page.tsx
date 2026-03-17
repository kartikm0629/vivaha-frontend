/**
 * Public guest event info page — no auth, no app install prompt.
 * Accessible to 60+ year old guests: readable at 9pt, high contrast, minimal chrome.
 */
import { Metadata } from 'next'
import { MapPin, Clock, Calendar, MessageCircle, Hotel } from 'lucide-react'

async function getWeddingPublicData(weddingId: string) {
  try {
    const { get } = await import('@/services/api-client')
    const [wedding, events] = await Promise.all([
      get<{ coupleNames?: string; name?: string }>(`/weddings/${weddingId}/public`),
      get<Array<{ id: string; name: string; type: string; date: string; time: string; venue: string; description?: string }>>(`/weddings/${weddingId}/events`),
    ])
    return {
      name: (wedding as { coupleNames?: string; name?: string }).coupleNames ?? (wedding as { name?: string }).name ?? 'Wedding',
      coupleNames: (wedding as { coupleNames?: string }).coupleNames ?? '',
      coordinatorPhone: '',
      events: events.map(e => ({
        id: e.id,
        name: e.name,
        type: e.type,
        date: e.date,
        time: e.time,
        venue: e.venue,
        address: e.description ?? undefined,
        dressCode: undefined as string | undefined,
        mapsLink: undefined as string | undefined,
      })),
      hotels: [] as Array<{ name: string; address: string; phone?: string; checkIn?: string; checkOut?: string }>,
    }
  } catch {
    return {
      name: 'Wedding',
      coupleNames: '',
      coordinatorPhone: '',
      events: [] as Array<{ id: string; name: string; type: string; date: string; time: string; venue: string; address?: string; dressCode?: string; mapsLink?: string }>,
      hotels: [] as Array<{ name: string; address: string; phone?: string; checkIn?: string; checkOut?: string }>,
    }
  }
}

export async function generateMetadata({ params }: { params: Promise<{ weddingId: string }> }): Promise<Metadata> {
  const { weddingId } = await params
  const data = await getWeddingPublicData(weddingId)
  return {
    title: `${data.name} — Wedding Events`,
    description: `All ceremony and event details for ${data.name}'s wedding.`,
  }
}

const EVENT_COLORS: Record<string, string> = {
  mehendi:   '#16a34a',
  haldi:     '#ca8a04',
  sangeet:   '#7c3aed',
  ceremony:  '#c44320',
  reception: '#1d4ed8',
  custom:    '#64748b',
}

const EVENT_LABELS: Record<string, string> = {
  mehendi: 'Mehendi', haldi: 'Haldi', sangeet: 'Sangeet',
  ceremony: 'Ceremony', reception: 'Reception', custom: 'Event',
}

export default async function PublicEventsPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params
  const data = await getWeddingPublicData(weddingId)

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <div style={{ background: 'var(--accent-primary)', padding: '24px 20px 20px', textAlign: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.78)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
          You&apos;re invited
        </p>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.75rem, 6vw, 2.5rem)', fontWeight: 600, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1.1, margin: 0 }}>
          {data.name}
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.82rem', marginTop: 6 }}>
          Wedding celebration details
        </p>
      </div>

      <div style={{ maxWidth: 600, margin: '0 auto', padding: '0 16px 48px' }}>

        {/* Events */}
        {data.events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '0.9rem' }}>Event details will appear here once published by the couple.</p>
          </div>
        ) : (
          <>
            <p style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', margin: '24px 0 12px' }}>
              Ceremonies & Events
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {data.events.map(event => {
                const color = EVENT_COLORS[event.type] ?? EVENT_COLORS.custom
                return (
                  <div key={event.id} style={{
                    background: 'var(--bg-card)',
                    borderRadius: 16,
                    border: '1px solid var(--border)',
                    borderLeft: `4px solid ${color}`,
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-sm)',
                  }}>
                    <div style={{ padding: '16px 16px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color, background: `${color}18`, padding: '2px 8px', borderRadius: 99 }}>
                          {EVENT_LABELS[event.type] ?? event.type}
                        </span>
                      </div>
                      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 10px', letterSpacing: '-0.01em' }}>
                        {event.name}
                      </h2>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Calendar style={{ width: 14, height: 14, color: 'var(--text-muted)', flexShrink: 0 }} />
                          <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                            {new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                          </span>
                        </div>
                        {event.time && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Clock style={{ width: 14, height: 14, color: 'var(--text-muted)', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{event.time}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                          <MapPin style={{ width: 14, height: 14, color: 'var(--text-muted)', flexShrink: 0, marginTop: 2 }} />
                          <div>
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>{event.venue}</span>
                            {event.address && (
                              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>{event.address}</p>
                            )}
                          </div>
                        </div>
                        {event.dressCode && (
                          <div style={{ marginTop: 4, padding: '6px 10px', background: 'var(--bg-muted)', borderRadius: 8 }}>
                            <span style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', fontWeight: 600 }}>Dress code: </span>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{event.dressCode}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {event.mapsLink && (
                      <a href={event.mapsLink} target="_blank" rel="noopener noreferrer"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 16px', background: 'var(--bg-muted)', borderTop: '1px solid var(--border)', textDecoration: 'none', color: 'var(--accent-primary)', fontSize: '0.82rem', fontWeight: 600 }}>
                        <MapPin style={{ width: 14, height: 14 }} />
                        Open in Maps
                      </a>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* Hotel section */}
        {data.hotels.length > 0 && (
          <>
            <p style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', margin: '28px 0 12px' }}>
              Outstation guests — where to stay
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.hotels.map((hotel, i) => (
                <div key={i} style={{ background: 'var(--bg-card)', borderRadius: 14, border: '1px solid var(--border)', padding: '14px 16px', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Hotel style={{ width: 18, height: 18, color: 'var(--accent-primary)' }} />
                    </div>
                    <div>
                      <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{hotel.name}</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>{hotel.address}</p>
                    </div>
                  </div>
                  {(hotel.checkIn || hotel.checkOut || hotel.phone) && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: '6px 16px' }}>
                      {hotel.checkIn && <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Check-in: {hotel.checkIn}</span>}
                      {hotel.checkOut && <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Check-out: {hotel.checkOut}</span>}
                      {hotel.phone && (
                        <a href={`tel:${hotel.phone}`} style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none' }}>
                          {hotel.phone}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* WhatsApp coordinator contact */}
        {data.coordinatorPhone && (
          <a
            href={`https://wa.me/${data.coordinatorPhone.replace(/\D/g, '')}?text=${encodeURIComponent('Hi! I have a question about the wedding.')}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              marginTop: 28, padding: '14px 20px',
              background: '#25D366', borderRadius: 14,
              color: '#ffffff', textDecoration: 'none',
              fontSize: '0.9rem', fontWeight: 600,
              boxShadow: '0 2px 8px rgba(37,211,102,0.3)',
            }}
          >
            <MessageCircle style={{ width: 20, height: 20 }} />
            Questions? Chat with the coordinator
          </a>
        )}

        {/* Footer */}
        <p style={{ textAlign: 'center', marginTop: 40, fontSize: '0.72rem', color: '#c08060' }}>
          Powered by{' '}
          <a href="https://vivaha.app" target="_blank" rel="noopener noreferrer" style={{ color: '#c8581a', fontWeight: 600, textDecoration: 'none' }}>
            Vivaha · vivaha.app
          </a>
        </p>
      </div>
    </div>
  )
}
