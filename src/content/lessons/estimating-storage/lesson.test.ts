import { expect, test } from "vitest"
import { curriculum } from "@/content"

test("the real curriculum holds the estimating-storage lesson", () => {
  const lesson = curriculum.bySlug.get("estimating-storage")

  expect(lesson?.track).toBe("estimation")
  expect(lesson?.order).toBe(3)
  expect(lesson?.minutes).toBe(10)
  expect(lesson?.headings.map((heading) => heading.id)).toEqual([
    "a-disk-that-fills-up-by-friday",
    "estimating-storage-from-daily-uploads",
    "copies-multiply-your-storage",
    "metadata-and-blobs",
    "estimating-bandwidth",
    "facebook-s-haystack-photo-store",
    "when-storage-runs-out-or-a-disk-fails",
    "in-a-design-review",
  ])
  expect(lesson?.timeline.steps.map((step) => step.id)).toEqual([
    "upload", "blob", "row", "replicate", "sizes", "year", "serve", "bandwidth",
  ])
  expect(lesson?.quiz).toHaveLength(8)
  expect(lesson?.sources.map((source) => source.url)).toEqual([
    "https://www.usenix.org/conference/osdi10/finding-needle-haystack-facebooks-photo-storage",
    "https://engineering.fb.com/2009/04/30/core-infra/needle-in-a-haystack-efficient-storage-of-billions-of-photos/",
    "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
    "https://github.com/donnemartin/system-design-primer#back-of-the-envelope-calculations",
  ])
})
