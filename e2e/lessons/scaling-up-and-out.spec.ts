import { expect, gotoReady, test } from "../fixtures"
import { answerQuiz, type QuizAnswer } from "../helpers"

const SCALING_CORRECT: readonly QuizAnswer[] = [
  { radio: "Find out why one request does so much work" },
  { radio: "Move the app to a bigger machine" },
  { radio: "Any server can answer any request, because user data lives outside the servers" },
  { radio: "The database that all 3 servers share" },
  { radio: "About 90%" },
  { radio: "Every write still went to the one main database" },
  { radio: "Run at least 2 servers behind a load balancer" },
  { order: "solved" },
]

test("the scaling-up-and-out answer key scores 8/8", async ({ page }) => {
  await gotoReady(page, "/#/learn/scaling-up-and-out")
  await answerQuiz(page, SCALING_CORRECT)

  await expect(page.getByTestId("quiz-score")).toHaveText("8/8")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
})

test("scaling-up-and-out shows 9 cues, 'lost' notes the missing session and 'db' marks the database busy", async ({ page }) => {
  const lesson = "/#/learn/scaling-up-and-out"
  await gotoReady(page, lesson)
  await expect(page.getByRole("heading", { level: 2, name: "Slow every evening" })).toBeVisible()
  await expect(page.locator('[data-testid="prose"] [data-cue]')).toHaveCount(9)
  const scene = page.getByTestId("scene")
  const three = scene.locator('[data-scene-node="three"]')
  const db = scene.locator('[data-scene-node="db"]')
  await expect(scene.locator('[data-scene-node][data-visible="true"]')).toHaveCount(3)
  await expect(page.getByText("Step 1 of 9")).toBeVisible()
  await gotoReady(page, `${lesson}/step/lost`)
  await expect(three).toHaveAttribute("data-visible", "true")
  await expect(three.getByTestId("scene-note")).toHaveText("who is this?")
  await gotoReady(page, `${lesson}/step/db`)
  await expect(db.getByTestId("scene-note")).toHaveText("CPU 90%")
})

test("lesson 1.3 has nine still figures and the Figma database figure", async ({ page }) => {
  await gotoReady(page, "/#/learn/scaling-up-and-out")
  const figures = page.locator('[data-testid="prose"] [data-testid="figure"]')
  await expect(figures).toHaveCount(9)
  await expect(figures.locator("button, [tabindex], [data-cue]")).toHaveCount(0)
  const figma = figures.filter({ hasText: "Figma's database changed shape between 2020 and 2023" })
  await expect(figma.locator("[data-scene-node]")).toHaveCount(6)
  await expect(figma.locator('[data-scene-node="main"]').getByTestId("scene-note")).toHaveText("largest machine")
  const fails = figures.filter({ hasText: "When Server 1 fails" })
  await expect(fails.locator('[data-scene-node="one"]')).toHaveAttribute("data-down", "")
})
