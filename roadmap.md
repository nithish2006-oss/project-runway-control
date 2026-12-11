# AutoDev AI MVP
- [x] Persist projects, agents, runs, artifacts, activity, and settings with isolated browser workspaces.
- [x] Implement bounded simulated orchestration, test/release gates, pause, resume, retry, and reports.
- [x] Build overview, project creation, workspace, agents, logs, and settings screens.
- [x] Verify orchestration rules, persistence, navigation, and desktop/mobile UI.

## Security, documentation, and QA
- [ ] Untrack .env and add ignore rules — blocked: Lovable requires tracked generated configuration and manages .gitignore.
- [x] Add a safe environment template and document repository, setup, commands, and simulation limitations.
- [x] Complete credential audit, tests, lint, and automatic production build verification (12 tests pass; lint has 0 errors and 9 development-only warnings; build OK).
- [ ] Recheck persistent workflows, gates, reports, isolation, and responsive routes without deleting existing data.
