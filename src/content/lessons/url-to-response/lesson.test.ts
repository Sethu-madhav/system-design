import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the url-to-response lesson", () => {
  const lesson = curriculum.bySlug.get("url-to-response")

  expect(lesson?.track).toBe("network")
  expect(lesson?.order).toBe(1)
  expect(lesson?.minutes).toBe(11)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "a-white-screen-on-the-train",
    "finding-the-address",
    "opening-a-connection",
    "making-it-private",
    "asking-for-the-page",
    "the-second-request-gets-a-head-start",
    "how-cloudflare-saved-434-years-a-day",
    "when-a-step-fails",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "tap", "lookup", "connect", "secure", "ask", "work", "reply", "reuse",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/",
    "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work",
    "https://web.dev/articles/ttfb",
    "https://hpbn.co/transport-layer-security-tls/",
    "https://www.rfc-editor.org/rfc/rfc8446.html",
  ])
})
