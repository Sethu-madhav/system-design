import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the estimating-traffic lesson", () => {
  const lesson = curriculum.bySlug.get("estimating-traffic")

  expect(lesson?.track).toBe("estimation")
  expect(lesson?.order).toBe(2)
  expect(lesson?.minutes).toBe(10)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "a-feed-that-slows-down-every-evening",
    "from-daily-users-to-requests-per-second",
    "rounding-so-it-stays-in-your-head",
    "plan-for-the-peak",
    "reads-and-writes",
    "twitter-s-record-second",
    "when-traffic-passes-the-plan",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "users", "average", "peak", "read", "miss", "write", "ratio", "overload",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://github.com/donnemartin/system-design-primer#back-of-the-envelope-calculations",
    "https://web.archive.org/web/20240411190703/https://blog.twitter.com/engineering/en_us/a/2013/new-tweets-per-second-record-and-how",
    "https://sre.google/sre-book/handling-overload/",
    "https://www.cs.cornell.edu/projects/ladis2009/talks/dean-keynote-ladis2009.pdf",
  ])
})
