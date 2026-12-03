# Domain docs

This repo has one context and no `GLOSSARY.md` or `docs/adr/`. Its domain is the course itself. Read these before you explore the code or write an issue.

- `docs/curriculum.md` lists every chapter and lesson in reading order. Each lesson section gives the slug, the lessons it builds on, the case study, the diagram and the quiz topics. It also sets the bar every lesson meets, in "What every lesson contains".
- `docs/plan.md` has the build plan, the decisions already made and the verification rules.
- `docs/design/architecture.md` has the module map and the trade-offs behind it.
- `docs/sources.md` lists the repos a lesson may link to. No lesson adapts or paraphrases them.
- `docs/agents/lesson-workflow.md` says how one lesson issue becomes a merged lesson.

## Use the curriculum's words

Name things the way `docs/curriculum.md` and the code do. A chapter is a track in the code, with the id from the `TRACKS` list in `src/content/curriculum.ts`. A lesson's top diagram is its scene. A step is one scene step, and a cue is the phrase in the text that plays it. A still figure has no controls and no cues.

## Flag conflicts

If your work contradicts `docs/plan.md` or `docs/curriculum.md`, say so in the issue or PR rather than changing the rule quietly.
