import { useRef } from 'react'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import type { BackupCounts } from './backup'
import { useImportBackup } from './useImportBackup'

function CountsList({ counts }: { counts: BackupCounts }) {
  return (
    <ul className="list-disc pl-5 text-body-md">
      <li>{counts.sessions} buổi tập</li>
      <li>{counts.setLogs} hiệp đã ghi</li>
      <li>{counts.bodyWeights} lần cân</li>
      <li>{counts.checkIns} lần check-in</li>
    </ul>
  )
}

export function ImportDialog() {
  const { state, selectFile, confirm, reset } = useImportBackup()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-label="Tệp sao lưu JSON"
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Clear so choosing the same file again still fires onChange.
          event.target.value = ''
          if (file) void selectFile(file)
        }}
      />
      <Button block disabled={state.step === 'restoring'} onClick={() => inputRef.current?.click()}>
        Nhập từ tệp sao lưu (.json)
      </Button>

      {state.step === 'error' ? (
        <Banner role="alert">
          <p>{state.message}</p>
          <Button variant="ghost" className="mt-1 px-0" onClick={reset}>
            Đóng
          </Button>
        </Banner>
      ) : null}

      {state.step === 'preview' ? (
        <Card raised className="flex flex-col gap-3" role="group" aria-label="Xác nhận khôi phục">
          <div>
            <p className="text-title font-semibold">{state.fileName}</p>
            <p className="text-body-sm text-on-surface-muted">
              Xuất ngày {new Date(state.backup.exportedAt).toLocaleString('vi-VN', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
          <CountsList counts={state.counts} />
          <Banner>
            Nhập sẽ <strong>thay thế toàn bộ</strong> dữ liệu hiện có trên máy này. Hành động này không hoàn tác được.
          </Banner>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={reset}>Hủy</Button>
            <Button variant="danger" onClick={() => void confirm()}>
              Thay thế dữ liệu
            </Button>
          </div>
        </Card>
      ) : null}

      {state.step === 'restoring' ? <p role="status">Đang khôi phục…</p> : null}

      {state.step === 'done' ? (
        <Banner tone="neutral" role="status">
          <p className="font-semibold">Đã khôi phục dữ liệu</p>
          <CountsList counts={state.counts} />
          <Button variant="ghost" className="mt-1 px-0" onClick={reset}>
            Đóng
          </Button>
        </Banner>
      ) : null}
    </div>
  )
}
