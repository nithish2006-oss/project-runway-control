CREATE FUNCTION public.start_simulation(p_project_id uuid, p_workspace_key text, p_state jsonb) RETURNS uuid LANGUAGE plpgsql SET search_path = public AS $$
DECLARE run_id uuid;
BEGIN
IF NOT EXISTS (SELECT 1 FROM public.projects WHERE id = p_project_id AND workspace_key = p_workspace_key) THEN RAISE EXCEPTION 'Project not found'; END IF;
INSERT INTO public.runs(project_id,state) VALUES (p_project_id,p_state) RETURNING id INTO run_id;
INSERT INTO public.activity_logs(run_id,agent,event,severity,details) VALUES (run_id,'Project Manager','Simulation started','info','Deterministic demo orchestration. No real model, code execution, or deployment. Advances while the dashboard is open.');
RETURN run_id;
END; $$;
REVOKE ALL ON FUNCTION public.start_simulation(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.start_simulation(uuid,text,jsonb) TO service_role;