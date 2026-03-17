 export async function safeCopyText(text: string): Promise<{ ok: boolean; reason?: string }> {
   if (typeof navigator === 'undefined') return { ok: false, reason: 'unavailable' }
   const canWrite = !!navigator.clipboard?.writeText
   if (!canWrite) return { ok: false, reason: 'unsupported' }
   try {
     await navigator.clipboard.writeText(text)
     return { ok: true }
   } catch {
     return { ok: false, reason: 'failed' }
   }
 }
