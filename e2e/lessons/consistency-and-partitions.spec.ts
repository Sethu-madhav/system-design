import { expect, gotoReady, test } from "../fixtures"
import { answerQuiz, type QuizAnswer } from "../helpers"

const CONSISTENCY_CORRECT: readonly QuizAnswer[] = [
  { radio: "Refuse it, so the balance cannot be spent twice" },
  { radio: "Accept it and add the counts together when the link returns" },
  { radio: "Nothing. The choice is forced only during a split" },
  { radio: "Networks break, so the system will face splits whether it plans for them or not" },
  { radio: "About one coast-to-coast round trip, roughly 70 ms, on every write" },
  { radio: "The items added on the other side disappear without an error" },
  { radio: "An item they deleted comes back" },
  { order: "solved" },
]

test("the consistency answer key scores 8/8", async ({ page }) => {
  await gotoReady(page, "/#/learn/consistency-and-partitions")
  await answerQuiz(page, CONSISTENCY_CORRECT)

  await expect(page.getByTestId("quiz-score")).toHaveText("8/8")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
})

test("consistency shows 9 cues, 'split' takes the link down and 'accept' notes the two carts", async ({ page }) => {
  const lesson = "/#/learn/consistency-and-partitions"
  await gotoReady(page, lesson)
  await expect(page.getByRole("heading", { level: 2, name: "Two copies, two places" })).toBeVisible()
  await expect(page.locator('[data-testid="prose"] [data-cue]')).toHaveCount(9)
  const scene = page.getByTestId("scene")
  const link = scene.locator('[data-scene-node="link"]')
  const east = scene.locator('[data-scene-node="east"]')
  const west = scene.locator('[data-scene-node="west"]')
  await expect(scene.locator('[data-scene-node][data-visible="true"]')).toHaveCount(5)
  await expect(page.getByText("Step 1 of 9")).toBeVisible()
  await gotoReady(page, `${lesson}/step/split`)
  await expect(link).toHaveAttribute("data-down", "")
  await gotoReady(page, `${lesson}/step/accept`)
  await expect(link).toHaveAttribute("data-down", "")
  await expect(east.getByTestId("scene-note")).toHaveText("holds book, lamp")
  await expect(west.getByTestId("scene-note")).toHaveText("holds book, pen")
  await gotoReady(page, `${lesson}/step/merge`)
  await expect(link).not.toHaveAttribute("data-down", "")
  await expect(west.getByTestId("scene-note")).toHaveText("holds book, lamp, pen")
})
