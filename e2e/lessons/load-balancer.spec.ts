import { expect, gotoReady, test } from "../fixtures"
import { answerQuiz } from "../helpers"

const path = "/#/learn/load-balancer"

test("answering all correctly shows 8/8 and passed", async ({ page }) => {
  await gotoReady(page, path)
  await answerQuiz(page)

  await expect(page.getByTestId("quiz-score")).toHaveText("8/8")
  await expect(page.getByTestId("quiz-verdict")).toHaveText("Passed")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
  await expect(page.getByTestId("quiz-answer")).toHaveCount(8)
  expect(await page.getByTestId("quiz-answer").evaluateAll((items) =>
    items.every((item) => item.getAttribute("data-correct") === "true"),
  )).toBe(true)
})

test("lesson shows h2 'One server is not enough' and 10 cues", async ({ page }) => {
  await gotoReady(page, "/#/learn/load-balancer")
  await expect(page.locator('[data-testid="prose"] h2[id="one-server-is-not-enough"]')).toHaveText("One server is not enough")
  await expect(page.locator('[data-testid="prose"] [data-cue]')).toHaveCount(10)
})
