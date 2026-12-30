import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the http lesson", () => {
  const lesson = curriculum.bySlug.get("http")

  expect(lesson?.track).toBe("network")
  expect(lesson?.order).toBe(4)
  expect(lesson?.minutes).toBe(12)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "should-he-tap-buy-again",
    "what-a-request-says",
    "three-files-three-ways-to-wait",
    "do-not-send-the-poster-twice",
    "what-the-number-means",
    "which-requests-are-safe-to-repeat",
    "when-faster-requests-made-news-feed-slower",
    "when-it-goes-wrong",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "page", "css", "poster", "map", "together", "saved", "check", "buy", "retry",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://engineering.fb.com/2020/10/21/networking-traffic/how-facebook-is-bringing-quic-to-billions/",
    "https://www.rfc-editor.org/rfc/rfc9110.html",
    "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status",
    "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching",
    "https://hpbn.co/http2/",
  ])
})
