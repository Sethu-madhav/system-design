import { expect, gotoReady, test } from "../fixtures"
import { answerQuiz, type QuizAnswer } from "../helpers"

const SYSTEM_DESIGN_CORRECT: readonly QuizAnswer[] = [
  { checks: ["Users can post a photo", "Users can follow other users"] },
  { radio: "Spare room for deploys, traffic peaks and failures" },
  { radio: "Who uses it, and which actions must work, such as one-to-one or group chat?" },
  { radio: "About 2,300" },
  { radio: "Add a second copy of the database that can take over" },
  { radio: "Both can be good designs, because their requirements differ" },
  { radio: "A bank account balance" },
  { order: "solved" },
]

test("the what-system-design-is answer key scores 8/8", async ({ page }) => {
  await gotoReady(page, "/#/learn/what-system-design-is")
  await answerQuiz(page, SYSTEM_DESIGN_CORRECT)

  await expect(page.getByTestId("quiz-score")).toHaveText("8/8")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
})

test("what-system-design-is shows 8 cues, 'dies' crosses out the database and 'bottleneck' brings it back", async ({ page }) => {
  const lesson = "/#/learn/what-system-design-is"
  await gotoReady(page, lesson)
  await expect(page.getByRole("heading", { level: 2, name: "A one-line idea is not a design" })).toBeVisible()
  await expect(page.locator('[data-testid="prose"] [data-cue]')).toHaveCount(8)
  const scene = page.getByTestId("scene")
  const db = scene.locator('[data-scene-node="db"]')
  await expect(scene.locator('[data-scene-node][data-visible="true"]')).toHaveCount(3)
  await expect(page.getByText("Step 1 of 8")).toBeVisible()
  await gotoReady(page, `${lesson}/step/dies`)
  await expect(db).toHaveAttribute("data-down", "")
  await expect(db.getByTestId("scene-note")).toHaveText("what if this dies?")
  await gotoReady(page, `${lesson}/step/bottleneck`)
  await expect(db).not.toHaveAttribute("data-down", "")
  await expect(db.getByTestId("scene-note")).toHaveText("runs out first")
})

test("what-system-design-is shows 10 still figures that never play, and the Stack Overflow figure draws the 2016 setup", async ({ page }) => {
  await gotoReady(page, "/#/learn/what-system-design-is")
  const figures = page.locator('[data-testid="prose"] [data-testid="figure"]')
  await expect(figures).toHaveCount(10)
  await expect(figures.locator("button, [tabindex], [data-cue]")).toHaveCount(0)
  await expect(figures.locator('[data-testid="stage"]')).toHaveCount(0)
  const stack = figures.filter({ hasText: "Stack Overflow ran this setup in February 2016" })
  await expect(stack.locator("[data-scene-node]")).toHaveCount(8)
  await expect(stack.locator("[data-scene-packet]")).toHaveCount(7)
  await expect(stack.locator('[data-scene-node="web"]').getByTestId("scene-note")).toHaveText("1 could carry it")
  await expect(stack.locator('[data-scene-node="sql"] svg[data-ink]')).toBeAttached()
  const standby = figures.filter({ hasText: "a standby copy takes over" })
  await expect(standby.locator('[data-scene-node="db"]')).toHaveAttribute("data-down", "")
  await expect(page.getByTestId("scene").getByText("Step 1 of 8")).toBeVisible()
})
