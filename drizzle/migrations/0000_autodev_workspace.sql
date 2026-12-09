CREATE TABLE public.projects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), workspace_key text NOT NULL, name text NOT NULL, description text NOT NULL, preferences jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE INDEX projects_workspace_idx ON public.projects(workspace_key, created_at DESC);
CREATE TABLE public.runs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE, state jsonb NOT NULL, revision integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.runs TO service_role;
ALTER TABLE public.runs ENABLE ROW LEVEL SECURITY;
CREATE INDEX runs_project_idx ON public.runs(project_id,created_at DESC);
CREATE TABLE public.activity_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), run_id uuid NOT NULL REFERENCES public.runs(id) ON DELETE CASCADE, agent text NOT NULL, event text NOT NULL, severity text NOT NULL, details text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.activity_logs TO service_role;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
CREATE INDEX activity_logs_run_idx ON public.activity_logs(run_id,created_at DESC);
CREATE TABLE public.artifacts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), run_id uuid NOT NULL REFERENCES public.runs(id) ON DELETE CASCADE, stage text NOT NULL, name text NOT NULL, content text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.artifacts TO service_role;
ALTER TABLE public.artifacts ENABLE ROW LEVEL SECURITY;
CREATE INDEX artifacts_run_idx ON public.artifacts(run_id,created_at DESC);
CREATE TABLE public.workspace_settings (workspace_key text PRIMARY KEY, config jsonb NOT NULL DEFAULT '{}');
GRANT ALL ON public.workspace_settings TO service_role;
ALTER TABLE public.workspace_settings ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.agent_definitions (id text PRIMARY KEY, name text NOT NULL, role text NOT NULL, input text NOT NULL, decision text NOT NULL, output text NOT NULL, handoff text NOT NULL);
GRANT ALL ON public.agent_definitions TO service_role;
ALTER TABLE public.agent_definitions ENABLE ROW LEVEL SECURITY;
INSERT INTO public.agent_definitions(id,name,role,input,decision,output,handoff) VALUES
('orchestrator','Project Manager','Orchestrator','Project goal and stage results','Plan sequence, approve handoffs, enforce retry and test gates','Execution plan and completion report','Requirement Analyst'),
('requirements','Requirement Analyst','Requirements','Project description and technology preferences','Identify functional requirements, scope, and acceptance criteria','Requirements specification','Software Architect'),
('architecture','Software Architect','Architecture','Approved requirements','Define modules, API contracts, and architecture boundaries','Architecture decision record','Developer + Database Engineer'),
('development','Developer','Implementation','Architecture and acceptance criteria','Choose implementation structure and feature interfaces','Implementation plan and sample source scaffold','QA / Testing'),
('database','Database Engineer','Data modeling','Requirements and architecture','Define entities, relationships, constraints, and indexes','Database schema proposal','QA / Testing'),
('testing','QA / Testing','Quality assurance','Implementation and schema artifacts','Evaluate acceptance criteria and gate release on passing tests','Simulated test results','Debugging / Repair or Deployment / Release'),
('debugging','Debugging / Repair','Recovery','Failed test report','Identify simulated root cause and propose a bounded repair','Repair summary and retest request','QA / Testing'),
('deployment','Deployment / Release','Release verification','Passing tests and release approval','Verify readiness; never claim an unconfigured deployment','Release checklist and final deployment status','Project Manager');
CREATE TABLE public.demo_templates (id text PRIMARY KEY, name text NOT NULL, description text NOT NULL, preferences jsonb NOT NULL);
GRANT ALL ON public.demo_templates TO service_role;
ALTER TABLE public.demo_templates ENABLE ROW LEVEL SECURITY;
INSERT INTO public.demo_templates VALUES ('student-management','Student Management System','Build a student management system with student registration, login, student CRUD, marks entry, grade calculation, search, and analytics. Include validation and clear acceptance criteria.', '{"frontend":"React + TypeScript","backend":"TypeScript","database":"PostgreSQL","scenario":"repair_once"}');
CREATE UNIQUE INDEX one_active_run_per_project ON public.runs(project_id) WHERE state->>'status' IN ('running','paused','awaiting_approval');
CREATE FUNCTION public.commit_simulation(p_run_id uuid,p_workspace_key text,p_revision integer,p_state jsonb,p_logs jsonb,p_artifacts jsonb) RETURNS boolean LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
UPDATE public.runs r SET state=p_state,revision=revision+1 WHERE r.id=p_run_id AND revision=p_revision AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id=r.project_id AND p.workspace_key=p_workspace_key);
IF NOT FOUND THEN RETURN false; END IF;
INSERT INTO public.activity_logs(run_id,agent,event,severity,details) SELECT p_run_id,x->>'agent',x->>'event',x->>'severity',x->>'details' FROM jsonb_array_elements(p_logs) x;
INSERT INTO public.artifacts(run_id,stage,name,content) SELECT p_run_id,x->>'stage',x->>'name',x->>'content' FROM jsonb_array_elements(p_artifacts) x;
RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.commit_simulation(uuid,text,integer,jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.commit_simulation(uuid,text,integer,jsonb,jsonb,jsonb) TO service_role;