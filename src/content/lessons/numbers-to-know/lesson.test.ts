import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the numbers-to-know lesson", () => {
  const lesson = curriculum.bySlug.get("numbers-to-know")

  expect(lesson?.track).toBe("estimation")
  expect(lesson?.order).toBe(1)
  expect(lesson?.minutes).toBe(11)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "a-page-that-takes-151-ms",
    "sizes",
    "how-long-things-take",
    "three-rules",
    "counting-round-trips",
    "when-a-fast-read-turns-slow",
    "facebook-s-cache",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "request", "local", "cache", "ssd", "far", "reply", "serial", "batch", "near",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know",
    "https://www.cs.cornell.edu/projects/ladis2009/talks/dean-keynote-ladis2009.pdf",
    "https://gist.github.com/jboner/2841832",
    "https://colin-scott.github.io/personal_website/research/interactive_latency.html",
    "https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala",
  ])
})
