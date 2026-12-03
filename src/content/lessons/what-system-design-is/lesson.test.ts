import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the what-system-design-is lesson", () => {
  const lesson = curriculum.bySlug.get("what-system-design-is")

  expect(lesson?.track).toBe("foundations")
  expect(lesson?.order).toBe(1)
  expect(lesson?.minutes).toBe(14)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "a-one-line-idea-is-not-a-design",
    "the-smallest-real-system",
    "what-the-product-does",
    "how-well-it-must-do-it",
    "ask-before-you-draw",
    "a-method-in-six-steps",
    "when-one-part-fails",
    "no-design-is-best-in-general",
    "stack-overflow-in-2016",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "request", "query", "answer", "users", "speed", "data", "dies", "bottleneck",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://github.com/donnemartin/system-design-primer#how-to-approach-a-system-design-interview-question",
    "https://sre.google/sre-book/service-level-objectives/",
    "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html",
    "https://dataintensive.net/",
    "https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/",
  ])
})
