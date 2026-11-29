import { getVideoLink } from '@/data/catalog'
import { cn } from '@/lib/cn'

type VideoLinkButtonProps = {
  exerciseId: string
  className?: string
}

/** Opens YouTube externally (app or tab) — no embeds, so nothing heavy loads on gym wifi. */
export function VideoLinkButton({ exerciseId, className }: VideoLinkButtonProps) {
  const link = getVideoLink(exerciseId)
  const isDirect = link.linkType === 'direct'

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('inline-flex min-h-12 items-center gap-2 text-label-md font-semibold text-accent', className)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
      </svg>
      <span>{isDirect ? 'Xem video' : 'Tìm video'}</span>
      {isDirect ? (
        <span className="text-body-sm font-normal text-on-surface-muted">· {link.oembedAuthor}</span>
      ) : (
        <span className="sr-only"> trên YouTube</span>
      )}
      <span className="sr-only"> (mở trong tab mới)</span>
    </a>
  )
}
