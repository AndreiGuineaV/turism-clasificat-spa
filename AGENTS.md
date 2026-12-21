# AGENTS.md

Instructions for the coding agent working in this repository, for example Antigravity CLI (`agy`).

## Project

**TurismClasificat** is a full-stack single-page web application for Romanian tourism that lets travelers verify whether an accommodation unit is officially classified to accept vacation vouchers (*vouchere de vacanță*) and holiday bonuses, while comparing the broader benefits and drawbacks of official classification. It uses Vue 3 (with Vite, Vue Router, Pinia, and Vuetify 3) in `web/`, an Express REST API in `api/`, Cloud Firestore via the Firebase Admin SDK, and Firebase Authentication. Read `README.md` and `docs/ARCHITECTURE.md` first.

All code, comments, technical documents (`README.md`, `docs/`, `work/`) and commit messages are in English. User-facing UI text in `web/` and the local gitignored learning guide (`GHID_INVATARE.md`) are in Romanian.

## Commands

The workflow skills use these commands by name. Run install first in a new checkout and whenever the dependencies change. `api/` commands apply from task `express-api-setup` onward; `web/` commands apply from task `vue-app-setup` onward.

| Name | Command | Notes |
| --- | --- | --- |
| install | `npm --prefix api ci` and `npm --prefix web ci` | installs the dependencies at the versions pinned by each lock file (use `install` only when adding/updating dependencies) |
| build | `npm --prefix web run build` | builds the Vue 3 production bundle; `api/` runs directly on Node.js with no build step |
| test | `npm --prefix api test` and `npm --prefix web test` | runs all automated tests (`node:test` for API, `vitest run` for frontend), without interaction, and exits |
| lint | `npm --prefix api run lint` and `npm --prefix web run lint` | static checks via ESLint; must report nothing |
| start | `npm --prefix api run dev` and `npm --prefix web run dev` | starts the Express API (port `3000`) and Vite dev server (port `5173`, proxying `/api`) for manual checks |

Configuration comes from local environment files (`api/.env` and `web/.env`, documented in `.env.example` templates) and a local Firebase service account JSON file referenced by path in `api/.env`. Never commit secrets, `.env` files, service account keys, `node_modules/`, build outputs (`web/dist/`), or the local learning guide (`GHID_INVATARE.md`).

## Git

- Base branch: `main`. The skills call it `<base>`.
- Code commits follow `docs/standards/git.md`. Task files are committed as `docs(<slug>): …`.
- Assignment requirement: git push history on GitHub must span at least 5 calendar days with commits covering every mandatory stage in `docs/ROADMAP.md`.

## Project documents

| Document | Content | Written by |
| --- | --- | --- |
| `README.md` | what the software does, how to install, run and test it | task-doc-updates |
| `docs/ARCHITECTURE.md` | components, data model, decisions | task-doc-updates |
| `docs/ROADMAP.md` | planned and finished increments | task-doc-updates |
| `docs/TECH_DEBT.md` | open shortcuts and placeholders | task-doc-updates |
| `docs/KNOWN_ISSUES.md` | known bugs and limitations | task-doc-updates |
| `docs/standards/*.md` | coding standards, with rule IDs | humans only |
| `GHID_INVATARE.md` *(gitignored)* | deep-dive Romanian study & rebuild-from-scratch guide | updated on each completed task, never committed |

## Workflow

Every change is a task. task-scoping chooses its slug (kebab-case, for example `express-api-setup`) and creates a branch with the same name and the directory `work/<slug>/`. When the task is finished, task-doc-updates moves the directory to `work/done/<slug>/`.

A task goes through eight phases. Each phase is a skill in `.agents/skills/` and runs in a new agent session.

| # | Skill | Reads | Writes | Continue when |
| --- | --- | --- | --- | --- |
| 1 | task-scoping | the user, project documents, the web | `scope.md` | the user confirms the scope |
| 2 | task-planning | `scope.md`, `critique.md`, documents, code | `plan.md` | always |
| 3 | task-plan-critique | `plan.md`, `scope.md`, documents, code | `critique.md` | verdict `approved` |
| 4 | task-development | approved `plan.md`, findings | code, tests, `dev-log.md`, `tech-debt.md` | tests pass |
| 5 | task-code-review | diff, `plan.md`, `dev-log.md`, `tech-debt.md` | `review.md` | verdict `approved` |
| 6 | task-testing | `scope.md`, `plan.md`, the running software | `test-report.md` | verdict `pass` |
| 7 | task-gitops | all task files, git | `pr.md`, pushed branch, pull request | branch pushed |
| 8 | task-doc-updates | all task files, project documents | project documents, `docs-update.md`; moves the task to `work/done/` | the user merges |

Loops: critique `changes-requested` goes back to task-planning; review `changes-requested` or test `fail` goes back to task-development, then to task-code-review again.

## Rules for every phase

1. One phase per session. Read this file, then the skill, then only the inputs the skill lists.
2. After task-scoping, every phase works on the task of the current branch: the slug is the branch name and the task files are in `work/<slug>/`. On `<base>`, or when that directory does not exist, stop and ask the user to switch to the task's branch. If only `work/done/<slug>/` exists, the task is closed: to change it, move the directory back (`git mv work/done/<slug> work/<slug>`), commit, and run the phase the change needs, usually task-development.
3. Write task files from the skill's template, in `assets/`. Keep the frontmatter; never edit a file that belongs to another phase.
4. Check the preconditions first. If one fails, stop and say what is missing.
5. When information is missing, ask the user; do not invent requirements.
6. Commit your phase's output on the task branch, adding each file explicitly (`git add <file>`). Only task-gitops and task-doc-updates push.
7. Keep task files short and precise: tables instead of prose, no text copied from other files (except in `pr.md`, which must stand alone). `scope.md` fits on about one page; `plan.md` stays under about 200 lines.
8. Check in proportion to the change: do not rerun a passing check without a change in between; no mutation testing and no prototypes of the planned code.
9. When closing a task in `task-doc-updates`, also append/update the corresponding section in `GHID_INVATARE.md` (in Romanian) with exact file paths, code explanations, data-flow traces, and step-by-step rebuild instructions so the author can learn and rebuild the project from scratch. Because `GHID_INVATARE.md` is in `.gitignore`, never stage or commit it.
10. End with the next step, in the form `Next: <skill>`.

## Increment budget

A task is one logical increment: testable on its own, and every existing test still passes.

- At most about 300 changed lines of production code and 10 files; tests, documents and generated files such as lock files do not count.
- At most one new runtime dependency per task (except the two initial framework scaffolding tasks, `express-api-setup` and `vue-app-setup`); development tools, such as a linter, do not count.
- Tests are essential, not exhaustive: one test for the success path of each requirement, plus one for each error case that protects security or data. A requirement usually needs one to three tests.

Larger work is split. A part that is not implemented yet is replaced by an explicit placeholder (a stub, a fake adapter, seeded dummy data, a monkey patch in tests), marked in code with `TODO(TD-<slug>-<n>)` and recorded in `work/<slug>/tech-debt.md`.
