import { finishLesson, type Lesson, type LessonDraft } from "./lesson"

export const TRACKS = [
  { id: "foundations", title: "Foundations", summary: "The core words and measures every later chapter uses.", planned: 5 },
  { id: "estimation", title: "Back of the envelope", summary: "Turn a product idea into the rough numbers that guide a design.", planned: 4 },
  { id: "network", title: "The path of a request", summary: "Follow one request across the network, from a click to a response.", planned: 5 },
  { id: "edge", title: "Edge and traffic", summary: "The boxes a request meets before it reaches application code.", planned: 4 },
  { id: "application", title: "Application services", summary: "The servers that run the product's code and how they talk to each other.", planned: 7 },
  { id: "data", title: "Databases", summary: "Where data lives, which is where most designs hit their limits.", planned: 10 },
  { id: "cache", title: "Caching", summary: "Keep copies of hot data close to where they are read.", planned: 4 },
  { id: "async", title: "Asynchronous work", summary: "Move slow work off the request path with queues and streams.", planned: 6 },
  { id: "distributed", title: "Distributed systems", summary: "The hard problems earlier chapters work around: clocks, leaders and locks.", planned: 4 },
  { id: "operations", title: "Running in production", summary: "Keep a system healthy after launch with monitoring, deploys and multiple regions.", planned: 4 },
  { id: "security", title: "Security", summary: "Who may do what, and how to keep data safe.", planned: 3 },
  { id: "case-studies", title: "Case studies", summary: "Design whole products end to end using everything above.", planned: 13 },
] as const

export type TrackId = (typeof TRACKS)[number]["id"]

export interface Track {
  readonly id: TrackId
  readonly title: string
  readonly summary: string
  readonly planned: number
  readonly lessons: readonly Lesson[]
}

export interface Curriculum {
  readonly tracks: readonly Track[]
  readonly flat: readonly Lesson[]
  readonly bySlug: ReadonlyMap<string, Lesson>
  readonly planned: number
}

export interface Neighbors {
  readonly prev?: Lesson
  readonly next?: Lesson
}

export function buildCurriculum(
  modules: Record<string, { readonly default?: LessonDraft }>,
): Curriculum {
  const lessons: Lesson[] = []

  for (const key of Object.keys(modules)) {
    const match = /^\.\/lessons\/([^/]+)\/lesson\.ts$/.exec(key)
    if (match === null) throw new Error(`unexpected lesson path ${key}`)

    const slug = match[1]
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`lesson folder ${slug} is not kebab-case`)
    }

    const draft = modules[key].default
    if (draft === undefined) throw new Error(`${key} has no default export`)

    lessons.push(finishLesson(slug, draft))
  }

  const tracks: Track[] = []

  for (const track of TRACKS) {
    const own = lessons.filter((lesson) => lesson.track === track.id).sort((a, b) => a.order - b.order)

    for (let index = 1; index < own.length; index += 1) {
      const previous = own[index - 1]
      const current = own[index]
      if (previous.order === current.order) {
        throw new Error(
          `${previous.slug} and ${current.slug} share order ${previous.order} in track ${track.id}`,
        )
      }
    }

    if (own.length > track.planned) {
      throw new Error(`track ${track.id} has ${own.length} lessons but plans ${track.planned}`)
    }

    tracks.push({ id: track.id, title: track.title, summary: track.summary, planned: track.planned, lessons: own })
  }

  const flat = tracks.flatMap((track) => track.lessons)
  const bySlug = new Map(flat.map((lesson) => [lesson.slug, lesson]))

  const planned = tracks.reduce((sum, track) => sum + track.planned, 0)

  return { tracks, flat, bySlug, planned }
}

export function neighbors(curriculum: Curriculum, slug: string): Neighbors {
  const index = curriculum.flat.findIndex((lesson) => lesson.slug === slug)
  if (index === -1) return {}

  const prev = curriculum.flat[index - 1]
  const next = curriculum.flat[index + 1]

  return {
    ...(prev === undefined ? {} : { prev }),
    ...(next === undefined ? {} : { next }),
  }
}
