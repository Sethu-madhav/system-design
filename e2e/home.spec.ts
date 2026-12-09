import { curriculum } from "./curriculum"
import { expect, gotoReady, test } from "./fixtures"

test("home explains the course", async ({ page }) => {
  await gotoReady(page, "/")
  await expect(page.getByRole("heading", { level: 1, name: "Learn system design" })).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "How a lesson works" })).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "Who it is for" })).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "Chapters" })).toBeVisible()
  const howItWorks = page.getByTestId("how-it-works")
  await expect(howItWorks.getByText("Read", { exact: true })).toBeVisible()
  await expect(howItWorks.getByText("Watch", { exact: true })).toBeVisible()
  await expect(howItWorks.getByText("Check", { exact: true })).toBeVisible()
  await expect(page.getByTestId("audience").locator("ol > li")).toHaveCount(4)
  await expect(page.getByRole("button", { name: "Reset progress" })).toBeVisible()
})

test("home lists all 12 numbered chapters and lets each chapter collapse and expand", async ({ page }) => {
  await gotoReady(page, "/")
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const headings = page.locator('[data-testid="track"] > h3')
  await expect(headings).toHaveText(
    curriculum.tracks.map((track, index) => new RegExp(`^${index + 1}\\.\\s*${escape(track.title)}`)),
  )

  const edgeTrack = page.locator('[data-testid="track"][data-track="edge"]')
  const edgeToggle = edgeTrack.getByTestId("chapter-toggle")
  const loadBalancerCard = edgeTrack.locator('[data-testid="lesson-card"][data-slug="load-balancer"]')
  await expect(edgeToggle).toHaveAttribute("aria-expanded", "true")
  await expect(loadBalancerCard).toBeVisible()
  await edgeToggle.click()
  await expect(edgeToggle).toHaveAttribute("aria-expanded", "false")
  await expect(loadBalancerCard).toBeHidden()
  await edgeToggle.click()
  await expect(edgeToggle).toHaveAttribute("aria-expanded", "true")
  await expect(loadBalancerCard).toBeVisible()

  const emptyTrack = page.locator('[data-testid="track"][data-track="network"]')
  const emptyToggle = emptyTrack.getByTestId("chapter-toggle")
  await expect(emptyToggle).toHaveAttribute("aria-expanded", "false")
  await expect(emptyToggle).toContainText("Coming soon · 5 lessons")
  await expect(edgeToggle).toContainText("1 of 4 ready")
  await expect(page.getByTestId("course-size")).toHaveText(
    `${curriculum.tracks.length} chapters · ${curriculum.flat.length} of ${curriculum.planned} lessons ready`,
  )
  await emptyToggle.click()
  await expect(emptyToggle).toHaveAttribute("aria-expanded", "true")
  await expect(emptyTrack.getByText("Lessons for this chapter are coming soon.", { exact: true })).toBeVisible()

  await page.getByRole("button", { name: "Collapse all" }).click()
  await expect(edgeToggle).toHaveAttribute("aria-expanded", "false")
  await expect(emptyToggle).toHaveAttribute("aria-expanded", "false")
  await page.getByRole("button", { name: "Expand all" }).click()
  await expect(edgeToggle).toHaveAttribute("aria-expanded", "true")
  await expect(emptyToggle).toHaveAttribute("aria-expanded", "true")
})
