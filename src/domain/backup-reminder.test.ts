import { describe, expect, it } from 'vitest'
import { isBackupOverdue } from './backup-reminder'

const now = new Date('2026-11-30T12:00:00.000Z')

describe('isBackupOverdue', () => {
  it('never nags a fresh install with no data', () => {
    expect(isBackupOverdue({ hasData: false, lastExportAt: undefined, now })).toBe(false)
  })

  it('nags when there is data but no export yet', () => {
    expect(isBackupOverdue({ hasData: true, lastExportAt: undefined, now })).toBe(true)
  })

  it('is quiet within 7 days and due from day 7', () => {
    expect(isBackupOverdue({ hasData: true, lastExportAt: '2026-11-24T12:00:01.000Z', now })).toBe(false)
    expect(isBackupOverdue({ hasData: true, lastExportAt: '2026-11-23T12:00:00.000Z', now })).toBe(true)
  })
})
