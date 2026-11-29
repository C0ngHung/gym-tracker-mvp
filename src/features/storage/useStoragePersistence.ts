import { useEffect, useState } from 'react'

/**
 * Asks the browser not to evict our IndexedDB under storage pressure. Returns whether storage is
 * persistent (`null` = unknown / unsupported). Granting is the browser's call, never guaranteed.
 */
export function useStoragePersistence(): boolean | null {
  const [persisted, setPersisted] = useState<boolean | null>(null)

  useEffect(() => {
    const storage = typeof navigator === 'undefined' ? undefined : navigator.storage
    if (!storage?.persist || !storage.persisted) return
    let cancelled = false
    void (async () => {
      try {
        const granted = (await storage.persisted()) || (await storage.persist())
        if (!cancelled) setPersisted(granted)
      } catch {
        // Unsupported or blocked: leave as unknown.
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return persisted
}
