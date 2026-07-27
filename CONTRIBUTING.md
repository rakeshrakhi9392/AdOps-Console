# Contributing

Thanks for helping improve AdOps Console. Keep changes focused and follow the process below so reviews and CI stay predictable.

## Branching workflow

1. Create a **feature branch off `main`** (e.g. `feature/issue-form-validation`, `fix/transition-400`).
2. Open a **pull request** into `main` — direct pushes to `main` should not be the normal path.
3. **CI must pass** before merge (see `.github/workflows/ci.yml`):
   - `backend-tests` — pytest against MongoDB
   - `frontend-tests` — `npm run build` and Jest

Address review feedback on the same branch; prefer small, reviewable PRs over large catch-alls.

## Planning with GitHub Issues

Work is tracked in **GitHub Issues**, with:

- **Labels:** `bug`, `feature`, `chore` (and others as needed)
- **Milestones:** for grouping work into release or sprint-sized batches

Link your PR to the related issue (e.g. `Fixes #12`) so planning stays connected to what lands on `main`. Issue boards, labels, and milestones are maintained on github.com.
