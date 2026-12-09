import { curriculum } from "./curriculum"
import { expect, test, gotoReady } from "./fixtures"

test("sidebar chapter headings are numbered and larger than the lesson titles under them", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await gotoReady(page, "/#/learn/latency-and-throughput")
  const sidebar = page.getByTestId("sidebar")
  const labels = sidebar.locator('[data-sidebar="group-label"]')
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  await expect(labels).toHaveText(
    curriculum.tracks.map((track, index) => new RegExp(`^${index + 1}\\.\\s*${escape(track.title)}\\s*${track.lessons.length}/${track.planned} lessons ready$`)),
  )
  const size = (selector: string) =>
    sidebar.locator(selector).first().evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))
  expect(await size('[data-sidebar="group-label"]')).toBeGreaterThan(await size('[data-sidebar="menu-button"]'))
})

test("clicking a chapter heading folds its lessons away and clicking again brings them back", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await gotoReady(page, "/#/learn/latency-and-throughput")
  const chapter = page.getByTestId("sidebar").locator('[data-testid="sidebar-chapter"][data-track="edge"]')
  const heading = chapter.locator('[data-sidebar="group-label"]')
  const link = chapter.getByRole("link", { name: "Load balancer" })
  await expect(heading).toHaveAttribute("aria-expanded", "true")
  await expect(link).toBeVisible()
  await heading.click()
  await expect(heading).toHaveAttribute("aria-expanded", "false")
  await expect(link).toBeHidden()
  await heading.click()
  await expect(link).toBeVisible()
})

test("empty chapters appear in the sidebar marked coming soon", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await gotoReady(page, "/")
  const emptyChapter = page.getByTestId("sidebar").locator('[data-testid="sidebar-chapter"][data-track="network"]')
  await expect(emptyChapter.locator('[data-sidebar="group-label"]')).toHaveText(/^3\.\s*The path of a request\s*0\/5 lessons ready$/)
  await expect(emptyChapter.getByText("Coming soon", { exact: true })).toBeVisible()
  await expect(emptyChapter.getByRole("button")).toHaveCount(0)
})

test("sidebar shows how many lessons are ready out of the planned total", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await gotoReady(page, "/")
  const sidebar = page.getByTestId("sidebar")
  await expect(sidebar.getByTestId("sidebar-total")).toHaveText(`${curriculum.flat.length} of ${curriculum.planned} lessons ready`)
  const edge = sidebar.locator('[data-testid="sidebar-chapter"][data-track="edge"]')
  await expect(edge.getByTestId("chapter-count")).toHaveText("1/4 lessons ready")
})
