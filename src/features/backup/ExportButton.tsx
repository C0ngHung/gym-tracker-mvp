import { useState } from 'react'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { downloadBackup } from './backup'

export function ExportButton() {
  const [working, setWorking] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleExport() {
    setWorking(true)
    setFailed(false)
    try {
      await downloadBackup()
    } catch {
      setFailed(true)
    } finally {
      setWorking(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button variant="primary" block disabled={working} onClick={() => void handleExport()}>
        {working ? 'Đang xuất…' : 'Xuất dữ liệu (JSON)'}
      </Button>
      {failed ? <Banner role="alert">Không xuất được tệp. Hãy thử lại.</Banner> : null}
    </div>
  )
}
