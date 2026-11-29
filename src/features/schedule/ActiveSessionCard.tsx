import { Link } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { buttonClassName } from '@/components/ui/buttonStyles'
import { Card } from '@/components/ui/Card'
import { getSessionTemplate } from '@/data/templates'
import type { Session } from '@/types/log.schema'

/** A workout is in progress (it survives reloads): offer to continue it. */
export function ActiveSessionCard({ session }: { session: Session }) {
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
      {/* Navigation is a link (middle-click / copy-link work), styled as the primary action. */}
      <Link to={`/session/${session.id}`} className={buttonClassName('primary', true)}>
        Tiếp tục buổi tập
      </Link>
    </Card>
  )
}
