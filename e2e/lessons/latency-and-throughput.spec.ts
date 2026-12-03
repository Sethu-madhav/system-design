import { expect, gotoReady, test } from "../fixtures"
import { answerQuiz, type QuizAnswer } from "../helpers"

const LATENCY_CORRECT: readonly QuizAnswer[] = [
  { radio: "Add an index so the feed query reads less data" },
  { radio: "1 in 100 feed loads takes 2 s or longer" },
  { radio: "The root waits for the slowest of many leaves" },
  { radio: "About 40%" },
  { radio: "It becomes many times longer than it is now" },
  { radio: "400" },
  { radio: "Limit the queue, and send a fast error when it is full" },
  { radio: "Analytics events that nobody waits on" },
]

test("the latency-and-throughput answer key scores 8/8", async ({ page }) => {
  await gotoReady(page, "/#/learn/latency-and-throughput")
  await answerQuiz(page, LATENCY_CORRECT)

  await expect(page.getByTestId("quiz-score")).toHaveText("8/8")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
})

test("latency-and-throughput shows 9 cues, 'wait' notes the queue wait and 'shed' marks the queue full", async ({ page }) => {
  const lesson = "/#/learn/latency-and-throughput"
  await gotoReady(page, lesson)
  await expect(page.getByRole("heading", { level: 2, name: "Fast at noon, slow at night" })).toBeVisible()
  await expect(page.locator('[data-testid="prose"] [data-cue]')).toHaveCount(9)
  const scene = page.getByTestId("scene")
  const queue = scene.locator('[data-scene-node="queue"]')
  await expect(scene.locator('[data-scene-node][data-visible="true"]')).toHaveCount(3)
  await expect(page.getByText("Step 1 of 9")).toBeVisible()
  await gotoReady(page, `${lesson}/step/wait`)
  await expect(queue.getByTestId("scene-note")).toHaveText("wait 90 ms")
  await gotoReady(page, `${lesson}/step/shed`)
  await expect(queue.getByTestId("scene-note")).toHaveText("full")
})

test("lesson 1.2 has ten still figures and the Google fan-out figure", async ({ page }) => {
  await gotoReady(page, "/#/learn/latency-and-throughput")
  const figures = page.locator('[data-testid="prose"] [data-testid="figure"]')
  await expect(figures).toHaveCount(10)
  await expect(figures.locator("button, [tabindex], [data-cue]")).toHaveCount(0)
  const google = figures.filter({ hasText: "A Google root server sends each request" })
  await expect(google.locator("[data-scene-node]")).toHaveCount(5)
  await expect(google.locator("[data-scene-packet]")).toHaveCount(2)
  await expect(google.locator('[data-scene-node="slow"]').getByTestId("scene-note")).toHaveText("140 ms")
  const overload = figures.filter({ hasText: "a new request gets a fast 503 error" })
  await expect(overload.locator('[data-scene-node="queue"]').getByTestId("scene-note")).toHaveText("full")
})
