const KEY = (weddingId: string, eventId: string) => `vivaha:muhurat:${weddingId}:${eventId}`

export function getMuhuratNote(weddingId: string, eventId: string): string {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem(KEY(weddingId, eventId)) ?? ''
}

export function setMuhuratNote(weddingId: string, eventId: string, note: string) {
  if (typeof window === 'undefined') return
  const v = note.trim()
  if (!v) localStorage.removeItem(KEY(weddingId, eventId))
  else localStorage.setItem(KEY(weddingId, eventId), v)
}

