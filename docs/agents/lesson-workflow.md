# Lesson workflow

This file says how to turn one lesson issue into a pull request. Every lesson issue points here. The issue names one section of `docs/curriculum.md`, and that section says what the lesson teaches. This file says how to build it.

You write the lesson text, the diagram, the still figures, the quiz and the tests yourself, then open one PR. The repo owner reviews and merges it.

## 1. Before you start

1. Check that the issue has no open blockers. `gh api repos/Sethu-madhav/system-design/issues/<n> --jq .issue_dependencies_summary.blocked_by` must print 0.
2. Claim it with `gh issue edit <n> --add-assignee @me`.
3. Branch `lesson/<slug>` from `origin/main`. Use `pnpm` only. Never use `npm`, `npx`, `yarn` or `bun`.
4. Read these in full:
   - `Instructions.md`.
   - In `docs/curriculum.md`, the sections "Who it is for", "Examples and case studies", "What every lesson contains", "What the diagram engine can draw", and the issue's own lesson section.
   - "Lessons after step 15" in `docs/plan.md`.
   - `.agents/skills/unslop/SKILL.md`.
5. Read `src/content/lessons/scaling-up-and-out/lesson.ts` as the model for a lesson file. It has a top scene with cues, one still figure per section, a quiz and sources.
6. Read each lesson the issue builds on, in `src/content/lessons/`. Use the same terms. Do not explain again what an earlier lesson already explained. Say "as lesson 1.4 showed" and move on.

Do not read or change `vendor/`. Do not edit `docs/curriculum.md` or `docs/decisions.tsv`. The PR is the record of the work.

## 2. Write the lesson

The lesson is one new file, `src/content/lessons/<slug>/lesson.ts`. It imports `defineLesson`, `defineScene`, `figure` and `md` from `@/content/author`. The folder name is the slug. `track` is the chapter's track id from the `TRACKS` list in `src/content/curriculum.ts`. `order` is the lesson's number within its chapter, so lesson 6.3 has order 3.

Cover everything the curriculum section lists: each idea, each named option, the case study, the diagram's steps and the quiz topics. Meet every point in "What every lesson contains". In short:

- 1,000 to 2,000 words. It opens with a concrete problem in a small unnamed app, then grows the example, then works through the case study.
- A section on failure says what breaks, what the user sees and what the design does about it.
- The last section says what to say in a design review.
- The top diagram has 6 to 12 steps. The text cues every step after the first exactly once.
- Each section holds one still figure on its own line. The case study section's figure shows the whole system.
- The quiz has 5 to 8 questions. Each wrong option says why it is wrong. At least half the questions ask for a decision.
- 3 to 6 further-reading links, each one a source the reader can trust.

Draw only with the node kinds in `src/scene/model.ts` and the moves in "What the diagram engine can draw". If the curriculum's diagram needs something the engine cannot draw, stop. Comment on the issue with what is missing, and open a new `ready-for-agent` issue for the engine change that blocks this one. A lesson PR never changes the engine.

## 3. Check the facts

The case study retells a public engineering post, paper or post-incident report.

- Open the source and check every number, date, name and quote the lesson uses against it.
- In the PR description, list each fact next to the source sentence it comes from.
- If the curriculum's source cannot be reached, use another public source that shows the same idea. Say why in the PR.
- When the lesson does its own arithmetic on a source's numbers, the text says so and calls the result rough.
- Every further-reading URL must return 200 on the day you open the PR.

## 4. Check originality

Write the lesson from general knowledge. No lesson adapts, paraphrases or follows the outline of any repo in `docs/sources.md`. Those repos appear only as further-reading links, and the lesson has no attribution section.

After the draft is done, read the matching sections of the repos in `docs/sources.md`. The check passes when the lesson's headings, the order of its points, its examples and its sentences all differ from each one. Write what you compared and the result in the PR.

## 5. Unslop

Run `/unslop` on every piece of text in the lesson. That covers the summary, the body, the headings, the captions, the diagram notes, the quiz questions, the options and the explanations. Check each rule in `.agents/skills/unslop/SKILL.md` and rewrite until none applies. Rule 13 (no em dashes) and rule 17 (sentence case headings) apply to every heading, quiz question and answer.

## 6. Tests

A lesson adds 2 test files and edits no other test. Lesson 1.3 is the model to copy.

- `src/content/lessons/<slug>/lesson.test.ts` checks the lesson's track, order, minutes, heading ids, scene step ids, quiz length and source URLs. See `src/content/lessons/scaling-up-and-out/lesson.test.ts`.
- `e2e/lessons/<slug>.spec.ts` holds the lesson's quiz key and its e2e tests. See `e2e/lessons/scaling-up-and-out.spec.ts`. It has 3 tests.
  - The key test answers the quiz with the key and expects full marks. The pass mark is 70%, so a key with one wrong answer still passes the quiz. Only this test catches it.
  - The scene test opens the lesson and checks the first heading, the cue count, the visible boxes, the step count and 2 or 3 of the diagram's notes.
  - The figure test checks one still figure per section, with no buttons, tab stops or cues. It also checks the boxes and notes of the case study's figure.

The shared tests read the lessons from the curriculum, so a new lesson needs no edit to them. They check the progress count, the Continue card, the sidebar's chapter numbers and the list of chapters with lessons. The axe scan runs on every lesson page in both themes. `src/content/content.test.ts` runs its layout, cue, summary and quiz checks on every lesson too.

If a shared test breaks when you add a lesson, fix the shared test so it reads what it needs from the curriculum. Change no assertion in another lesson's tests.

## 7. Run the checks

Run these from the repo root. Send each one's output to a log file and read the summary lines.

```bash
pnpm install > /tmp/install.log 2>&1; tail -3 /tmp/install.log
pnpm build > /tmp/build.log 2>&1; grep -E "Tests +[0-9]+|error" /tmp/build.log
pnpm test > /tmp/test.log 2>&1; grep -E "Test Files|Tests +[0-9]" /tmp/test.log
pnpm e2e > /tmp/e2e.log 2>&1; grep -E "✘|^ +[0-9]+ (passed|failed)" /tmp/e2e.log
```

All 3 must pass. `pnpm build` also runs the content checks, so a cue with no step or a step with no cue fails it. Playwright serves the built app on port 4173. If another process holds that port, wait for it to close rather than killing it.

Then open the page with `pnpm build && pnpm preview` and look at `#/learn/<slug>` at 1280 px and at 390 px wide. The diagram and the figures fit without crossing boxes, and the page does not scroll sideways.

## 8. Open the pull request

1. Merge `origin/main` into the branch and run the checks again if anything changed.
2. Commit with a message like `feat: add lesson 6.3, transactions and isolation`.
3. Open the PR against `main` with `gh pr create`. Its body has these parts:
   - `Closes #<issue>`.
   - A short summary of the lesson, its sections, the diagram's steps and the quiz.
   - The fact check list from step 3.
   - The originality check from step 4.
   - The summary line of each command in step 7.
4. Do not merge the PR. The repo owner reviews it, and fixes go on the same branch.
