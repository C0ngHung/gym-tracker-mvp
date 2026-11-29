import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { updateSettings } from '@/db/settings.repo'
import { timeOfDayGuide } from '@/data/nutrition'
import { BackupReminder } from '@/features/backup/BackupReminder'
import { ExportButton } from '@/features/backup/ExportButton'
import { ImportDialog } from '@/features/backup/ImportDialog'
import { scheduleModeOptions } from '@/features/schedule/scheduleCopy'
import { useSettings } from '@/features/settings/useSettings'
import { useStoragePersistence } from '@/features/storage/useStoragePersistence'
import type { Side, TimeOfDay } from '@/types/log.schema'

const timeOfDayOptions: readonly { value: TimeOfDay; label: string }[] = [
  { value: 'morning', label: 'Sáng sớm' },
  { value: 'evening', label: 'Tối' },
]

const sideOptions: readonly { value: Side; label: string }[] = [
  { value: 'left', label: 'Trái' },
  { value: 'right', label: 'Phải' },
]

function SectionTitle({ children }: { children: string }) {
  return <h2 className="text-title font-semibold">{children}</h2>
}

function formatExportTime(iso: string | undefined): string {
  if (!iso) return 'Chưa từng xuất.'
  return `Lần xuất gần nhất: ${new Date(iso).toLocaleString('vi-VN', { dateStyle: 'medium', timeStyle: 'short' })}`
}

function storageStatus(persisted: boolean | null): string {
  if (persisted === null) return 'Không xác định được trạng thái lưu trữ của trình duyệt.'
  return persisted
    ? 'Trình duyệt đã đánh dấu dữ liệu là bền vững (ít bị xóa khi thiếu bộ nhớ).'
    : 'Trình duyệt chưa đảm bảo lưu bền vững. Hãy sao lưu thường xuyên và thêm ứng dụng vào Màn hình chính.'
}

export function SettingsPage() {
  const settings = useSettings()
  const persisted = useStoragePersistence()

  if (!settings) return null

  const scheduleDescription = scheduleModeOptions.find((option) => option.value === settings.scheduleMode)?.descriptionVi

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <PageHeader title="Cài đặt" />
      <BackupReminder />

      <Card className="flex flex-col gap-3">
        <SectionTitle>Lịch tập</SectionTitle>
        <SegmentedControl
          label="Chế độ lịch tập"
          options={scheduleModeOptions}
          value={settings.scheduleMode}
          onChange={(scheduleMode) => void updateSettings({ scheduleMode })}
        />
        <p className="text-body-sm text-on-surface-muted">{scheduleDescription}</p>
      </Card>

      <Card className="flex flex-col gap-3">
        <SectionTitle>Thời điểm tập mặc định</SectionTitle>
        <SegmentedControl
          label="Thời điểm tập mặc định"
          options={timeOfDayOptions}
          value={settings.defaultTimeOfDay}
          onChange={(defaultTimeOfDay) => void updateSettings({ defaultTimeOfDay })}
        />
        <p className="text-label-md font-semibold">{timeOfDayGuide[settings.defaultTimeOfDay].labelVi}</p>
        <ul className="list-disc pl-5 text-body-sm text-on-surface-muted">
          {timeOfDayGuide[settings.defaultTimeOfDay].notesVi.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-3">
        <SectionTitle>Bên yếu hơn</SectionTitle>
        <p className="text-body-sm text-on-surface-muted">
          Bài đơn bên sẽ bắt đầu từ bên yếu hơn. Mặc định là bên phải (theo kết quả InBody) — đổi lại nếu thực tế khác.
        </p>
        <div className="flex flex-col gap-1">
          <span className="text-label-sm font-semibold text-on-surface-muted">Tay yếu hơn</span>
          <SegmentedControl
            label="Tay yếu hơn"
            options={sideOptions}
            value={settings.weakArm}
            onChange={(weakArm) => void updateSettings({ weakArm })}
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-label-sm font-semibold text-on-surface-muted">Chân yếu hơn</span>
          <SegmentedControl
            label="Chân yếu hơn"
            options={sideOptions}
            value={settings.weakLeg}
            onChange={(weakLeg) => void updateSettings({ weakLeg })}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <SectionTitle>Sao lưu & khôi phục</SectionTitle>
        <p className="text-body-sm text-on-surface-muted">
          Dữ liệu chỉ lưu trên máy này (không có máy chủ). Xuất tệp JSON để giữ lịch sử an toàn khi xóa bộ nhớ trình
          duyệt hoặc đổi điện thoại.
        </p>
        <p className="text-body-md">{formatExportTime(settings.lastExportAt)}</p>
        <ExportButton />
        <ImportDialog />
      </Card>

      <Card className="flex flex-col gap-2">
        <SectionTitle>Lưu trữ</SectionTitle>
        <p className="text-body-sm text-on-surface-muted">{storageStatus(persisted)}</p>
      </Card>
    </div>
  )
}
