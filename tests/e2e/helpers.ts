import { expect, type Locator, type Page } from '@playwright/test'

/** Fails if any <input> inside `scope` is too narrow for its text (e.g. "10" shown as "1O"). */
export async function expectInputsNotClipped(scope: Locator): Promise<void> {
  const clipped = await scope.locator('input').evaluateAll((inputs) =>
    inputs
      .filter((input) => (input as HTMLInputElement).scrollWidth > (input as HTMLInputElement).clientWidth)
      .map((input) => (input as HTMLInputElement).value),
  )
  expect(clipped, 'numeric inputs whose text is clipped').toEqual([])
}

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

/**
 * Fails if anything is wider than the device. Compares against Playwright's configured viewport,
 * NOT window.innerWidth: under mobile emulation Chrome zooms out to fit overflowing content, which
 * grows innerWidth along with scrollWidth and would hide the problem.
 */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const deviceWidth = page.viewportSize()?.width ?? 0
  const { scrollWidth, offenders } = await page.evaluate((limit) => {
    const wide = [...document.querySelectorAll('body *')]
      .filter((element) => {
        const rect = element.getBoundingClientRect()
        return rect.width > 0 && rect.right > limit + 0.5
      })
      .slice(0, 6)
      .map((element) => `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 48)} right=${Math.round(element.getBoundingClientRect().right)}`)
    return { scrollWidth: document.documentElement.scrollWidth, offenders: wide }
  }, deviceWidth)
  expect(scrollWidth, `wider than the ${deviceWidth}px device; offenders: ${offenders.join(' | ')}`).toBeLessThanOrEqual(deviceWidth)
}
