import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the dns lesson", () => {
  const lesson = curriculum.bySlug.get("dns")

  expect(lesson?.track).toBe("network")
  expect(lesson?.order).toBe(2)
  expect(lesson?.minutes).toBe(11)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "your-aunt-still-sees-the-old-site",
    "nobody-knows-every-address",
    "the-answer-gets-remembered",
    "how-long-should-an-answer-live",
    "what-a-name-can-point-to",
    "steering-traffic-with-answers",
    "slack-s-undo-button-made-it-worse",
    "when-dns-fails",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "ask", "root", "tld", "auth", "answer", "change", "again", "expire", "refresh",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://slack.engineering/what-happened-during-slacks-dnssec-rollout/",
    "https://www.rfc-editor.org/rfc/rfc8767.html",
    "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html",
    "https://developers.google.com/speed/public-dns/docs/intro",
    "https://root-servers.org/",
  ])
})
