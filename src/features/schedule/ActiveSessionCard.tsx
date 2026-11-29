import { useNavigate } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { getSessionTemplate } from '@/data/templates'
import type { Session } from '@/types/log.schema'

/** A workout is in progress (it survives reloads): offer to continue it. */
export function ActiveSessionCard({ session }: { session: Session }) {
  const navigate = useNavigate()
  const template = getSessionTemplate(session.templateId)
  const startedAt = new Date(session.startedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })

  return (
    <Card className="flex flex-col gap-3 border-accent">
      <Badge tone="accent" className="self-start">
        Đang tập
      </Badge>
      <div>
        <h2 className="text-headline-md font-bold">{template.nameVi}</h2>
        <p className="text-body-md text-on-surface-muted">Bắt đầu lúc {startedAt}</p>
      </div>
      <Button variant="primary" block onClick={() => void navigate(`/session/${session.id}`)}>
        Tiếp tục buổi tập
      </Button>
    </Card>
  )
}
