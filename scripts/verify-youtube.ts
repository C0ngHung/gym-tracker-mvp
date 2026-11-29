/**
 * YouTube link verification gate.
 *
 * Reads scripts/video-candidates.json, verifies every candidateUrl against the
 * YouTube oEmbed endpoint (HTTP 200 + title/author inspection), and writes
 * src/data/video-links.json. Anything unverified becomes an explicit
 * `linkType: "search"` link — a direct URL is never written without passing.
 *
 * Exit code: 1 if any provided candidate failed verification, else 0.
 * Usage: npm run verify:videos
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { exercises } from '../src/data/exercises.ts'
import { buildSearchUrl, videoLinksSchema, type VideoLinks } from '../src/data/video-links.schema.ts'

type Candidate = {
  searchQuery: string
  /** Every entry must appear in the oEmbed title; "a|b" means either word. */
  titleKeywords: string[]
  candidateUrl?: string
}

type Status = 'DIRECT' | 'SEARCH' | 'FAILED'

type Row = {
  id: string
  status: Status
  author: string
  title: string
  notes: string[]
}

type OembedResult = { ok: true; title: string; author: string } | { ok: false; reason: string }

/** Optional overrides (used to test the gate against scratch files): --candidates <path> --out <path> */
function pathFromArgs(flag: string, fallback: URL): URL {
  const index = process.argv.indexOf(flag)
  const value = index >= 0 ? process.argv[index + 1] : undefined
  return value ? pathToFileURL(resolve(value)) : fallback
}

const CANDIDATES_PATH = pathFromArgs('--candidates', new URL('./video-candidates.json', import.meta.url))
const OUTPUT_PATH = pathFromArgs('--out', new URL('../src/data/video-links.json', import.meta.url))
const OEMBED_ENDPOINT = 'https://www.youtube.com/oembed'
const WATCH_URL_PATTERN = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/
const CONCURRENCY = 5

const PREFERRED_AUTHORS = [
  'jeff nippard',
  'renaissance periodization',
  'mike israetel',
  'jeremy ethier',
  'squat university',
  'sean nalewanyj',
]

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function titleMatches(title: string, keyword: string): boolean {
  const haystack = normalize(title)
  return keyword.split('|').some((alternative) => haystack.includes(normalize(alternative)))
}

async function fetchOembed(videoUrl: string): Promise<OembedResult> {
  const endpoint = `${OEMBED_ENDPOINT}?url=${encodeURIComponent(videoUrl)}&format=json`
  let lastReason = 'unknown error'
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(15_000) })
      if (response.status >= 500) {
        lastReason = `HTTP ${response.status}`
        continue
      }
      if (response.status !== 200) return { ok: false, reason: `HTTP ${response.status}` }
      const data = (await response.json()) as { title?: unknown; author_name?: unknown }
      if (typeof data.title !== 'string' || typeof data.author_name !== 'string') {
        return { ok: false, reason: 'oEmbed response missing title/author_name' }
      }
      return { ok: true, title: data.title, author: data.author_name }
    } catch (error) {
      lastReason = error instanceof Error ? error.message : String(error)
    }
  }
  return { ok: false, reason: lastReason }
}

async function verifyCandidate(id: string, candidate: Candidate): Promise<{ row: Row; link: VideoLinks[string] }> {
  const searchLink = { linkType: 'search', url: buildSearchUrl(candidate.searchQuery), query: candidate.searchQuery } as const

  if (!candidate.candidateUrl) {
    return { row: { id, status: 'SEARCH', author: '', title: '', notes: ['no candidate URL'] }, link: searchLink }
  }

  const fail = (reason: string, author = '', title = '') => ({
    row: { id, status: 'FAILED' as const, author, title, notes: [`${reason} → downgraded to search`] },
    link: searchLink,
  })

  if (!WATCH_URL_PATTERN.test(candidate.candidateUrl)) return fail('not a canonical watch URL')

  const result = await fetchOembed(candidate.candidateUrl)
  if (!result.ok) return fail(result.reason)

  const missing = candidate.titleKeywords.filter((keyword) => !titleMatches(result.title, keyword))
  if (missing.length > 0) return fail(`title lacks "${missing.join('", "')}"`, result.author, result.title)

  const notes: string[] = []
  const authorKey = normalize(result.author)
  if (!PREFERRED_AUTHORS.some((preferred) => authorKey.includes(preferred))) notes.push('⚠ non-preferred author')

  return {
    row: { id, status: 'DIRECT', author: result.author, title: result.title, notes },
    link: {
      linkType: 'direct',
      url: candidate.candidateUrl,
      oembedTitle: result.title,
      oembedAuthor: result.author,
      verifiedAt: new Date().toISOString(),
    },
  }
}

async function mapWithConcurrency<T, R>(items: readonly T[], limit: number, task: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let next = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await task(items[index] as T)
    }
  })
  await Promise.all(workers)
  return results
}

function truncate(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length - 1)}…` : text
}

async function main() {
  const candidates = JSON.parse(readFileSync(CANDIDATES_PATH, 'utf8')) as Record<string, Candidate>
  const exerciseIds = exercises.map((exercise) => exercise.id)

  const missing = exerciseIds.filter((id) => !(id in candidates))
  const unknown = Object.keys(candidates).filter((id) => !exerciseIds.includes(id))
  if (missing.length > 0 || unknown.length > 0) {
    console.error(`Candidate file out of sync. Missing: [${missing.join(', ')}] Unknown: [${unknown.join(', ')}]`)
    process.exit(1)
  }

  const outcomes = await mapWithConcurrency(exerciseIds, CONCURRENCY, (id) => verifyCandidate(id, candidates[id] as Candidate))

  const links: VideoLinks = {}
  exerciseIds.forEach((id, index) => {
    links[id] = (outcomes[index] as (typeof outcomes)[number]).link
  })
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(videoLinksSchema.parse(links), null, 2)}\n`)

  const rows = outcomes.map((outcome) => outcome.row)
  const idWidth = Math.max(...rows.map((row) => row.id.length))
  const authorWidth = Math.max(8, ...rows.map((row) => Math.min(row.author.length, 26)))
  console.log(`${'EXERCISE'.padEnd(idWidth)}  ${'STATUS'.padEnd(6)}  ${'AUTHOR'.padEnd(authorWidth)}  TITLE  [NOTES]`)
  for (const row of rows) {
    const notes = row.notes.length > 0 ? `  [${row.notes.join('; ')}]` : ''
    console.log(
      `${row.id.padEnd(idWidth)}  ${row.status.padEnd(6)}  ${truncate(row.author, 26).padEnd(authorWidth)}  ${truncate(row.title, 64)}${notes}`,
    )
  }

  const count = (status: Status) => rows.filter((row) => row.status === status).length
  console.log(`\nDIRECT ${count('DIRECT')} · SEARCH ${count('SEARCH')} · FAILED ${count('FAILED')} · total ${rows.length}`)
  console.log(`Wrote ${fileURLToPath(OUTPUT_PATH)}`)

  if (count('FAILED') > 0) {
    console.error('Some candidates failed verification and were downgraded to search links.')
    process.exit(1)
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
