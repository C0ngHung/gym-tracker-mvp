import { z } from 'zod'

const directLinkSchema = z.object({
  linkType: z.literal('direct'),
  url: z.string().regex(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/),
  oembedTitle: z.string().min(1),
  oembedAuthor: z.string().min(1),
  verifiedAt: z.iso.datetime(),
})

const searchLinkSchema = z.object({
  linkType: z.literal('search'),
  url: z.string().startsWith('https://www.youtube.com/results?search_query='),
  query: z.string().min(1),
})

export const videoLinkSchema = z.discriminatedUnion('linkType', [directLinkSchema, searchLinkSchema])

export const videoLinksSchema = z.record(z.string(), videoLinkSchema)

/** Direct links are only created by scripts/verify-youtube.ts after a passing oEmbed check. */
export type VideoLink = z.infer<typeof videoLinkSchema>
export type VideoLinks = z.infer<typeof videoLinksSchema>

export function buildSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
}
