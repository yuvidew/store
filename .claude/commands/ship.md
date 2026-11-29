---
description: Stage all changes, commit with a feat/fix/update/delete message, and push to main
argument-hint: "[optional commit summary]"
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*), Bash(git log:*), Bash(git remote:*), Bash(git branch:*)
---

Stage, commit and push the current work. Hard rules:

- **Never create or switch branches.** Do not run `git branch <name>`, `git checkout -b`, or `git switch -c`.
- **Only push to `main`**: use `git push origin HEAD:main`. Never push anywhere else, never force-push.
- If `git remote -v` shows no `origin`, stop and tell the user instead of pushing.

## Steps

1. Run `git status` and `git diff` (staged + unstaged) to understand the changes.
2. Never stage secrets (`.env*`, credentials, keys). If any appear in the changes, leave them out and warn the user.
3. Stage with `git add` (all relevant files).
4. Commit with a message in this style — lowercase type, colon, short imperative summary:
   - `feat: ...` — new feature or capability
   - `fix: ...` — bug fix
   - `update: ...` — change/improvement to existing behavior, config, deps, docs
   - `delete: ...` — removal of code, files, or features

   Pick the single type that best fits. Use "$ARGUMENTS" as the summary if given, otherwise write one from the diff. Add a body only if it clarifies why. End the message with the co-author attribution line from the session's system reminder, if present.
5. Push: `git push origin HEAD:main`.
6. Report the commit hash, message, and push result. If anything fails, show the error — don't retry with different flags.
