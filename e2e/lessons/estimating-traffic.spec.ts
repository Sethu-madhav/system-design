import { expect, gotoReady, test } from "../fixtures"
import { answerQuiz, type QuizAnswer } from "../helpers"

const ESTIMATING_CORRECT: readonly QuizAnswer[] = [
  { radio: "About 600 requests per second" },
  { radio: "About 9,000 reads per second" },
  { radio: "Add a cache in front of the database" },
  { radio: "Size for at least 10,000 requests per second plus headroom" },
  { radio: "Spikes far larger than a normal 2 to 10x daily peak, since live events can reach 25x or more" },
  { radio: "No, because items change before anyone rereads them, so a cache adds work without saving database load" },
  { radio: "Shed excess load by rejecting extra requests fast with an error so the remaining requests finish on time" },
  { order: "solved" },
]

const lesson = "/#/learn/estimating-traffic"

test("the estimating-traffic answer key scores 8/8", async ({ page }) => {
  await gotoReady(page, lesson)
  await answerQuiz(page, ESTIMATING_CORRECT)

  await expect(page.getByTestId("quiz-score")).toHaveText("8/8")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
})

test("estimating-traffic shows 7 cues, notes average, peak and ratio across steps", async ({ page }) => {
  await gotoReady(page, lesson)
  await expect(page.getByRole("heading", { level: 2, name: "A feed that slows down every evening" })).toBeVisible()
  await expect(page.locator('[data-testid="prose"] [data-cue]')).toHaveCount(7)
  const scene = page.getByTestId("scene")
  const server = scene.locator('[data-scene-node="server"]')
  const cache = scene.locator('[data-scene-node="cache"]')
  await expect(scene.locator('[data-scene-node][data-visible="true"]')).toHaveCount(6)
  await expect(page.getByText("Step 1 of 8")).toBeVisible()
  await gotoReady(page, `${lesson}/step/average`)
  await expect(server.getByTestId("scene-note")).toHaveText("2,300 reads/s")
  await gotoReady(page, `${lesson}/step/peak`)
  await expect(server.getByTestId("scene-note")).toHaveText("12,000 reads/s at peak")
  await gotoReady(page, `${lesson}/step/ratio`)
  await expect(cache.getByTestId("scene-note")).toHaveText("100 reads : 1 write")
})

test("estimating-traffic has 8 still figures and the Twitter record second figure", async ({ page }) => {
  await gotoReady(page, lesson)
  const figures = page.locator('[data-testid="prose"] [data-testid="figure"]')
  await expect(figures).toHaveCount(8)
  await expect(figures.locator("button, [tabindex], [data-cue]")).toHaveCount(0)
  await expect(figures.locator('[data-testid="stage"]')).toHaveCount(0)
  const twitter = figures.filter({ hasText: "Twitter on 3 August 2013" })
  await expect(twitter.locator("[data-scene-node]")).toHaveCount(4)
  await expect(twitter.locator("[data-scene-packet]")).toHaveCount(3)
  await expect(twitter.locator('[data-scene-node="internet"]').getByTestId("scene-note")).toHaveText("5,700/s average")
  await expect(twitter.locator('[data-scene-node="twitter"]').getByTestId("scene-note")).toHaveText("143,199/s peak")
})
