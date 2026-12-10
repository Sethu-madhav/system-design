import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the capacity-planning lesson", () => {
  const lesson = curriculum.bySlug.get("capacity-planning")

  expect(lesson?.track).toBe("estimation")
  expect(lesson?.order).toBe(4)
  expect(lesson?.minutes).toBe(10)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "one-lost-server-takes-the-whole-feed-down",
    "from-peak-traffic-to-a-first-server-count",
    "leaving-headroom-on-every-machine",
    "planning-for-n-1-n-2-and-fleet-size",
    "sizing-a-cache-with-the-80-20-rule",
    "google-s-n-2-shakespeare-example",
    "when-one-lost-server-triggers-a-cascade",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "traffic", "spread", "busy", "fail", "shift", "strain", "add", "steady",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://sre.google/sre-book/production-environment/",
    "https://sre.google/sre-book/addressing-cascading-failures/",
    "https://sre.google/sre-book/load-balancing-datacenter/",
    "https://github.com/donnemartin/system-design-primer#back-of-the-envelope-calculations",
  ])
})
