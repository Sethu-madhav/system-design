# Issue tracker: GitHub

Issues for this repo live in GitHub Issues at `Sethu-madhav/system-design`. Use the `gh` CLI, version 2.94 or later, for every operation.

## Conventions

- **Create an issue.** `gh issue create --title "..." --body-file <file>`.
- **Read an issue.** `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues.** `gh issue list --state open --label ready-for-agent --json number,title,labels`.
- **Make a sub-issue.** `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>` afterwards.
- **Blocking.** Use GitHub's native issue dependencies. Add an edge with `gh issue create --blocked-by <n>,<n> ...` or `gh issue edit <child> --add-blocked-by <blocker>`. An issue can start when every blocker is closed.
- **Count open blockers.** `gh api repos/Sethu-madhav/system-design/issues/<n> --jq .issue_dependencies_summary.blocked_by` prints the number of open blockers. 0 means the issue can start.
- **Comment.** `gh issue comment <number> --body "..."`.
- **Labels.** `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- **Close.** A merged PR whose body says `Closes #<n>` closes the issue. To close one by hand, comment with the reason first, then run `gh issue close <number>`.

File issues only into `Sethu-madhav/system-design`. Never file into `mattpocock/skills`.

## Finding the next lesson to build

The parent issue "Build the remaining lessons" holds every lesson issue as a sub-issue. This lists the open ones with no open blocker and no assignee, in curriculum order:

```bash
gh api --paginate repos/Sethu-madhav/system-design/issues/<parent>/sub_issues \
  --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'
```

Claim an issue with `gh issue edit <n> --add-assignee @me` before you start, so 2 sessions do not build the same lesson.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests. `/triage` reads this flag.)_

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue** above.
