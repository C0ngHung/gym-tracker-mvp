import { useState } from 'react'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { discardSession } from '@/db/sessions.repo'

type FinishSessionPanelProps = {
  sessionId: string
  onFinish: () => Promise<void>
}

/** Finish the workout, or abandon it (two-step so a stray tap cannot wipe a session). */
export function FinishSessionPanel({ sessionId, onFinish }: FinishSessionPanelProps) {
  const [confirmingDiscard, setConfirmingDiscard] = useState(false)
  const [busy, setBusy] = useState(false)

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="primary"
        block
        disabled={busy}
        onClick={() => {
          setBusy(true)
          void onFinish().finally(() => setBusy(false))
        }}
      >
        Kết thúc buổi tập
      </Button>

      {confirmingDiscard ? (
        <Banner role="alert">
          <p className="font-semibold">Hủy buổi tập này?</p>
          <p>Toàn bộ hiệp đã ghi trong buổi này sẽ bị xóa.</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button onClick={() => setConfirmingDiscard(false)}>Giữ lại</Button>
            <Button variant="danger" onClick={() => void discardSession(sessionId)}>
              Xóa buổi tập
            </Button>
          </div>
        </Banner>
      ) : (
        <Button variant="ghost" block onClick={() => setConfirmingDiscard(true)}>
          Hủy buổi tập
        </Button>
      )}
    </div>
  )
}
