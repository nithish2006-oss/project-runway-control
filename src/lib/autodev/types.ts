import type { RunState, Settings, Scenario } from "./engine";
export interface Preferences {
  frontend: "React + TypeScript" | "React";
  backend: "TypeScript" | "None";
  database: "PostgreSQL" | "None";
  scenario: Scenario;
}
export interface Project {
  id: string;
  name: string;
  description: string;
  preferences: Preferences;
  created_at: string;
}
export interface Run {
  id: string;
  project_id: string;
  state: RunState;
  revision: number;
  created_at: string;
}
export interface Agent {
  id: string;
  name: string;
  role: string;
  input: string;
  decision: string;
  output: string;
  handoff: string;
}
export interface Log {
  id: string;
  run_id: string;
  agent: string;
  event: string;
  severity: string;
  details: string;
  created_at: string;
}
export interface SavedArtifact {
  id: string;
  run_id: string;
  stage: string;
  name: string;
  content: string;
  created_at: string;
}
export interface DashboardData {
  projects: Project[];
  runs: Run[];
  agents: Agent[];
  logs: Log[];
  artifacts: SavedArtifact[];
  settings: Settings;
  demo: { name: string; description: string; preferences: Preferences };
}
