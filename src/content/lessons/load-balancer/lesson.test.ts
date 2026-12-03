import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the load-balancer lesson", () => {
  const lesson = curriculum.bySlug.get("load-balancer")

  expect(lesson?.track).toBe("edge")
  expect(lesson?.order).toBe(2)
  expect(lesson?.minutes).toBe(11)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "one-server-is-not-enough",
    "what-happens-to-one-request",
    "health-checks",
    "choosing-a-server",
    "layer-4-and-layer-7",
    "adding-and-removing-servers",
    "sessions-and-sticky-routing",
    "when-the-balancer-fails",
    "how-dropbox-balances-its-requests",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "arrive", "pick", "reply", "next", "probe", "fail", "reroute", "scale", "drain", "stateless",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://github.com/donnemartin/system-design-primer#load-balancer",
    "https://nginx.org/en/docs/http/load_balancing.html",
    "https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/outlier",
    "https://www.eecs.harvard.edu/~michaelm/postscripts/mythesis.pdf",
    "https://dropbox.tech/infrastructure/enhancing-bandaid-load-balancing-at-dropbox-by-leveraging-real-time-backend-server-load-information",
  ])
})
