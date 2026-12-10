import { buildCurriculum } from "./curriculum"
import type { LessonDraft } from "./lesson"

export const curriculum = buildCurriculum(
  import.meta.glob<{ readonly default: LessonDraft }>("./lessons/*/lesson.ts", { eager: true }),
)

export { neighbors, TRACKS } from "./curriculum"
export type { Curriculum, Neighbors, Track, TrackId } from "./curriculum"
export type { Lesson } from "./lesson"
export type { Prose, Block, Inline } from "./prose"
export { blockText } from "./prose"
export { displayOrder, grade, PASS_RATIO, seededShuffle, shuffledOrder } from "./quiz"
export type { Answer, Option, Question, QuestionResult, Quiz, QuizResult } from "./quiz"
export type { SourceRef } from "./sources"
