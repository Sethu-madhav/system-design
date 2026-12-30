import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the tcp-and-udp lesson", () => {
  const lesson = curriculum.bySlug.get("tcp-and-udp")

  expect(lesson?.track).toBe("network")
  expect(lesson?.order).toBe(3)
  expect(lesson?.minutes).toBe(11)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "one-lost-packet-and-two-endings",
    "tcp-keeps-count",
    "what-happens-to-packet-2",
    "tcp-also-watches-the-road",
    "when-order-gets-in-the-way",
    "udp-sends-and-moves-on",
    "why-discord-uses-both",
    "when-the-network-misbehaves",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "open", "first", "lost", "held", "ack", "resend", "sound", "gap", "onward",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc",
    "https://www.rfc-editor.org/rfc/rfc9293.html",
    "https://www.rfc-editor.org/rfc/rfc768.html",
    "https://hpbn.co/building-blocks-of-tcp/",
    "https://hpbn.co/building-blocks-of-udp/",
  ])
})
