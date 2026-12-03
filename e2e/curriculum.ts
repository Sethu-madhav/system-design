import { readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildCurriculum } from "../src/content/curriculum"
import type { LessonDraft } from "../src/content/lesson"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/content/lessons")

const modules: Record<string, { readonly default: LessonDraft }> = {}
for (const slug of readdirSync(root)) {
  modules[`./lessons/${slug}/lesson.ts`] = await import(path.join(root, slug, "lesson.ts"))
}

export const curriculum = buildCurriculum(modules)
