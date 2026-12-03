import { expect, gotoReady, test } from "../fixtures"
import { answerQuiz, type QuizAnswer } from "../helpers"

const AVAILABILITY_CORRECT: readonly QuizAnswer[] = [
  { radio: "About 43 minutes" },
  { radio: "About 99.7%" },
  { radio: "About 99.99%" },
  { radio: "The database" },
  { radio: "One power cut takes down both copies at once" },
  { radio: "The stateless app servers" },
  { radio: "The East Coast primaries still worked and held writes the West Coast never got" },
  { order: "solved" },
]

test("the availability answer key scores 8/8", async ({ page }) => {
  await gotoReady(page, "/#/learn/availability")
  await answerQuiz(page, AVAILABILITY_CORRECT)

  await expect(page.getByTestId("quiz-score")).toHaveText("8/8")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
})

test("availability shows 9 cues, 'notice' notes the missed heartbeats and 'rejoin' brings the old primary back", async ({ page }) => {
  const lesson = "/#/learn/availability"
  await gotoReady(page, lesson)
  await expect(page.getByRole("heading", { level: 2, name: "Down at 2 am" })).toBeVisible()
  await expect(page.locator('[data-testid="prose"] [data-cue]')).toHaveCount(9)
  const scene = page.getByTestId("scene")
  const primary = scene.locator('[data-scene-node="primary"]')
  const standby = scene.locator('[data-scene-node="standby"]')
  await expect(scene.locator('[data-scene-node][data-visible="true"]')).toHaveCount(4)
  await expect(page.getByText("Step 1 of 9")).toBeVisible()
  await gotoReady(page, `${lesson}/step/notice`)
  await expect(primary).toHaveAttribute("data-down", "")
  await expect(standby.getByTestId("scene-note")).toHaveText("no heartbeat for 3 s")
  await gotoReady(page, `${lesson}/step/rejoin`)
  await expect(primary).not.toHaveAttribute("data-down", "")
  await expect(primary.getByTestId("scene-note")).toHaveText("now the standby")
})
