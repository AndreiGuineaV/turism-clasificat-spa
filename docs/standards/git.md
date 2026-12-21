# Git standards

Scope: branching, commits, pull requests, and repository hygiene. Rule IDs (`GIT-<n>`) are cited in plans, critiques, and reviews.

## GIT-1. Conventional commit messages in English

Every commit uses Conventional Commits (`type(scope): summary`) in English so history stays readable and auditable. Task workflow files use `docs(<slug>): ...`.

```text
feat(api): add GET /api/accommodations endpoint with voucher filter
fix(web): handle 409 Conflict error when deleting used classification type
docs(express-api-setup): scope
```

Source: https://www.conventionalcommits.org/

## GIT-2. One branch per task, named after the slug

Work never happens directly on `main`. Each roadmap increment runs on a branch matching its kebab-case slug and merges via a Pull Request after review and testing pass.

```bash
git switch -c express-api-setup
```

Source: `AGENTS.md`

## GIT-3. Stage files explicitly

Add modified files by path (`git add <file>`) instead of `git add -A` or `git add .` so untracked secrets, temporary files, or local notes cannot leak into a commit.

```bash
git add api/src/routes/accommodations.js api/test/accommodations.test.js
```

Source: `AGENTS.md`

## GIT-4. Never commit secrets, generated artifacts, or personal study notes

`.env` files, Firebase service account keys (`*serviceAccount*.json`, `*firebase-adminsdk*.json`), `node_modules/`, `web/dist/`, and `GHID_INVATARE.md` must stay in `.gitignore` and never enter git history.

```gitignore
.env
*firebase-adminsdk*.json
GHID_INVATARE.md
```

Source: Project security requirements

## GIT-5. Incremental history across at least 5 days

Each mandatory development stage produces dedicated commits pushed on GitHub across at least 5 distinct calendar days; never squash the entire project into a single commit.

```text
Day 1: initial setup + express-api-setup
Day 2: vue-app-setup + firestore-connection
...
```

Source: Project assignment evaluation criteria
