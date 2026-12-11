# AutoDev AI MVP
- [x] Persist projects, agents, runs, artifacts, activity, and settings with isolated browser workspaces.
- [x] Implement bounded simulated orchestration, test/release gates, pause, resume, retry, and reports.
- [x] Build overview, project creation, workspace, agents, logs, and settings screens.
- [x] Verify orchestration rules, persistence, navigation, and desktop/mobile UI.

## Security, documentation, and QA
- [ ] Untrack .env and add ignore rules — blocked: Lovable requires tracked generated configuration and manages .gitignore.
- [x] Add a safe environment template and document repository, setup, commands, and simulation limitations.
- [x] Complete credential audit, tests, lint, and automatic production build verification (12 tests pass; lint has 0 errors and 9 development-only warnings; build OK).
- [x] Recheck project creation and persistence, pause/resume, recovery, approval gates, artifact downloads, filtered log exports, three-repair limits, blocked releases, reports, timeout retry, demo loading, and workspace isolation without deleting existing data.
- [x] Fix mobile Settings overflow and verify all content screens at 320px, 390px, and 1280px, saved mobile settings, eight agents, and navigation without runtime errors.
