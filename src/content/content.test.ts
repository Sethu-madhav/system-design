import { describe, expect, test } from "vitest"
import { curriculum, displayOrder } from "./index"
import { SOURCES } from "./sources"
import { lintLayout } from "@/scene/layout"

describe.each(curriculum.flat.map((lesson) => [lesson.slug, lesson] as const))(
  "lesson %s",
  (_slug, lesson) => {
    test("link sources with a repo point inside that repo's url", () => {
      for (const source of lesson.sources) {
        if (source.repo !== undefined) {
          expect(source.url.startsWith(SOURCES[source.repo].url)).toBe(true)
        }
      }
    })

    test("scene layout: no edge crosses a node, all nodes on the grid", () => {
      expect(lintLayout(lesson.timeline)).toEqual([])
    })

    test("figure layouts: no edge crosses a node, all nodes on the grid", () => {
      for (const block of lesson.body.blocks) {
        if (block.t === "figure") expect(lintLayout(block.timeline)).toEqual([])
      }
    })

    test("every scene step except the first is cued in the text", () => {
      for (const step of lesson.timeline.steps.slice(1)) {
        expect(lesson.body.cues).toContain(step.id)
      }
    })

    test("has a summary under 160 chars and at least 3 quiz questions", () => {
      expect(lesson.summary.length).toBeLessThan(160)
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(3)
    })
  },
)

test("quiz options are shuffled so the right answer is not always in one spot", () => {
  const counts = new Map<number, number>()
  let total = 0

  for (const lesson of curriculum.flat) {
    const spots = new Set<number>()

    lesson.quiz.forEach((question, index) => {
      if (question.kind !== "choice") return
      const order = displayOrder(lesson.slug, index, question)
      const spot = order.findIndex((optionIndex) => question.options[optionIndex]?.correct === true)
      spots.add(spot)
      counts.set(spot, (counts.get(spot) ?? 0) + 1)
      total += 1
    })

    expect(spots.size, lesson.slug).toBeGreaterThan(1)
  }

  for (const count of counts.values()) expect(count / total).toBeLessThan(0.5)
})
