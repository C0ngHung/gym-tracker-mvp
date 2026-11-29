import { expect, type Page } from '@playwright/test'

/** Writes rows straight into the app's IndexedDB (a second connection, like a real user's data would be). */
export async function putRows(page: Page, store: string, rows: Record<string, unknown>[]): Promise<void> {
  await page.evaluate(
    ([storeName, items]) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('gym-tracker')
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const idb = request.result
          const tx = idb.transaction(storeName as string, 'readwrite')
          for (const item of items as Record<string, unknown>[]) tx.objectStore(storeName as string).put(item)
          tx.oncomplete = () => {
            idb.close()
            resolve()
          }
          tx.onerror = () => reject(tx.error)
        }
      }),
    [store, rows] as const,
  )
}

export async function countRows(page: Page, store: string): Promise<number> {
  return page.evaluate(
    (storeName) =>
      new Promise<number>((resolve, reject) => {
        const request = indexedDB.open('gym-tracker')
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const idb = request.result
          const countRequest = idb.transaction(storeName, 'readonly').objectStore(storeName).count()
          countRequest.onsuccess = () => {
            idb.close()
            resolve(countRequest.result)
          }
          countRequest.onerror = () => reject(countRequest.error)
        }
      }),
    store,
  )
}

export async function deleteDatabase(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.deleteDatabase('gym-tracker')
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
        request.onblocked = () => resolve()
      }),
  )
}

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
}
