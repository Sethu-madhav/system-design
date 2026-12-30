import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the tls lesson", () => {
  const lesson = curriculum.bySlug.get("tls")

  expect(lesson?.track).toBe("network")
  expect(lesson?.order).toBe(5)
  expect(lesson?.minutes).toBe(11)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "who-else-is-on-this-wifi",
    "three-promises",
    "how-do-you-know-it-is-really-the-studio",
    "one-round-trip-to-a-shared-secret",
    "what-the-stranger-sees-now",
    "where-should-tls-end",
    "the-certificate-that-expired-the-day-after-christmas",
    "when-it-goes-wrong",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "connect", "hello", "proof", "verify", "ask", "answer", "tamper", "fake",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://blog.bazel.build/2026/01/16/ssl-cert-expiry.html",
    "https://www.rfc-editor.org/rfc/rfc9846.html",
    "https://letsencrypt.org/how-it-works/",
    "https://cloud.google.com/docs/security/encryption-in-transit",
    "https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security",
  ])
})
