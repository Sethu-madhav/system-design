import { expect, gotoReady, test } from "../fixtures"
import { answerQuiz, type QuizAnswer } from "../helpers"

const NUMBERS_CORRECT: readonly QuizAnswer[] = [
  { radio: "Fetch the same data in 1 or 2 batched queries" },
  { radio: "About 1,000 times" },
  { radio: "About 450 ms, 3 round trips of about 150 ms" },
  { radio: "Serve them from servers and data in Europe" },
  { radio: "In the memory of one cache server, since they come to about 10 GB" },
  { radio: "Each trip to the cache costs far more than the read in memory, so fewer trips make a faster page" },
  { radio: "A few to 10 ms, then read from the database instead" },
  { order: "solved" },
]

const lesson = "/#/learn/numbers-to-know"

test("the numbers-to-know answer key scores 8/8", async ({ page }) => {
  await gotoReady(page, lesson)
  await answerQuiz(page, NUMBERS_CORRECT)

  await expect(page.getByTestId("quiz-score")).toHaveText("8/8")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
})

test("numbers-to-know shows 9 cues, 'far' notes the 150 ms trip and 'batch' needs one trip", async ({ page }) => {
  await gotoReady(page, lesson)
  await expect(page.getByRole("heading", { level: 2, name: "A page that takes 151 ms" })).toBeVisible()
  await expect(page.locator('[data-testid="prose"] [data-cue]')).toHaveCount(9)
  const scene = page.getByTestId("scene")
  const cache = scene.locator('[data-scene-node="cache"]')
  const far = scene.locator('[data-scene-node="far"]')
  await expect(scene.locator('[data-scene-node][data-visible="true"]')).toHaveCount(5)
  await expect(page.getByText("Step 1 of 9")).toBeVisible()
  await gotoReady(page, `${lesson}/step/far`)
  await expect(far.getByTestId("scene-note")).toHaveText("150 ms trip")
  await gotoReady(page, `${lesson}/step/serial`)
  await expect(cache.getByTestId("scene-note")).toHaveText("30 trips, 15 ms")
  await gotoReady(page, `${lesson}/step/batch`)
  await expect(cache.getByTestId("scene-note")).toHaveText("1 trip, 0.5 ms")
})

test("numbers-to-know has 8 still figures and the Facebook region figure", async ({ page }) => {
  await gotoReady(page, lesson)
  const figures = page.locator('[data-testid="prose"] [data-testid="figure"]')
  await expect(figures).toHaveCount(8)
  await expect(figures.locator("button, [tabindex], [data-cue]")).toHaveCount(0)
  await expect(figures.locator('[data-testid="stage"]')).toHaveCount(0)
  const facebook = figures.filter({ hasText: "One Facebook region in 2013" })
  await expect(facebook.locator("[data-scene-node]")).toHaveCount(4)
  await expect(facebook.locator("[data-scene-packet]")).toHaveCount(5)
  await expect(facebook.locator('[data-scene-node="memcache"]').getByTestId("scene-note")).toHaveText("333 µs median")
  const times = figures.filter({ hasText: "The 5 times to remember" })
  await expect(times.locator('[data-scene-node="disk"]').getByTestId("scene-note")).toHaveText("10 ms")
  await expect(times.locator('[data-scene-node="far"]').getByTestId("scene-note")).toHaveText("150 ms")
})
