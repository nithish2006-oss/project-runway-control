# Project Runway Control

Build a polished, functional MVP web application named "AutoDev AI" — an autonomous multi-agent software engineering control center.

PRODUCT GOAL
A user submits a software project idea. AutoDev AI turns it into a structured project workspace showing eight specialist agents, a staged execution pipeline, artifacts, activity logs, test results, recovery attempts, and a final completion report. This first release must be an honest, usable orchestration dashboard MVP. Do not falsely claim it can execute arbitrary code, provision external infrastructure, or deploy real applications unless those integrations are actually implemented and configured.

STACK
Use the platform's supported full-stack TypeScript stack, React, Tailwind, shadcn/ui and its available persistent backend/database. Do not attempt Java Spring Boot in this MVP. Keep code modular, typed, and production-minded.

DESIGN
Premium developer-tool aesthetic: dark navy/charcoal background, subtle indigo/violet accents, crisp typography, restrained gradients, clear status colors, polished responsive layout for desktop and mobile. Avoid generic landing-page design. Build an actual application dashboard with sidebar navigation.

CORE SCREENS
1. Overview dashboard: project count, active runs, completed runs, failed tasks; current mission card; agent status grid; recent activity; pipeline progress.
2. New project flow: project name, description/goal, frontend/backend/database preferences, create project button. Seed a suggested mission: Student Management System with student registration, login, CRUD, marks, grade calculation, search, and analytics.
3. Project workspace: requirements, architecture, implementation, database, testing, debugging, deployment stages; stage statuses; deliverables/artifacts; execution timeline; retry failed stage action; pause/resume controls.
4. Agents page: eight agent profiles with role, input, decision responsibility, output, current status, and handoff destination:
   - Project Manager / Orchestrator
   - Requirement Analyst
   - Software Architect
   - Developer
   - Database Engineer
   - QA / Testing
   - Debugging / Repair
   - Deployment / Release
5. Activity / Logs: timestamp, agent, event, severity, details, filters.
6. Settings: model/provider configuration placeholders, retry limit, timeout, approval gates, environment safety settings. Clearly mark integrations that need credentials as not connected.

FUNCTIONAL BEHAVIOR
- Create and persist projects in the backend.
- Include a seeded demo project for the Student Management System if the database is empty, or provide a one-click load-demo action.
- Implement a deterministic demo orchestration workflow with explicit stages: requirements -> architecture -> development and database (parallel stage representation) -> testing -> debugging/retest loop -> deployment verification -> final report.
- Provide a "Start run" action that advances through stages with realistic status updates and useful generated summaries/artifacts. Make it clear this is a simulated/demo execution until real model and execution integrations are configured.
- Persist run status, stage status, logs, and artifacts.
- Allow retry on failed stage, pause/resume, and view stage details.
- Add retry limits and a visible failure state. Never infinite-loop.
- Test gate: deployment cannot be marked complete unless test stage passes. If a simulated test fails, route to debugging and retest, with a maximum of 3 repair attempts, then mark needs_attention.
- Show final report with requirements covered, test summary, unresolved issues, and deployment status.
- Add empty, loading, and error states, form validation, toast feedback, accessible controls, and responsive navigation.
- Seed the eight agent definitions with the input/decision/output/handoff descriptions.
- Do not hardcode fake claims of real model usage or real cloud deployment. Label simulated agent actions clearly.

DELIVERABLE
Implement the complete MVP, not just a mockup or static landing page. Ensure navigation and primary actions work, database persistence is wired, and the app builds cleanly.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://project-runway-control.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/11615f3a-a9fc-428a-8a12-b4092781993f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
