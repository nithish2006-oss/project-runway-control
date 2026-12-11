<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- Use an opaque HttpOnly browser capability, hashed server-side, to isolate MVP workspaces without account sign-in; never expose the capability or allow direct public table access.
- Start runs and their first logs in one database function; keep orchestration transitions in a pure typed module and commit run state, artifacts, and logs atomically with optimistic revisions; this prevents duplicate or conflicting simulation steps.
- Treat all execution as a deterministic simulation and advance it only while the dashboard is open; no code runner, external deployment, or model connection is implied.
- Keep shared application navigation in an application shell and give each content screen its own route and metadata; this keeps the dashboard navigable and shareable.
- Keep generated Cloud integration files unchanged; exclude only their generated formatting from lint, while retaining semantic lint checks, because Lovable owns those files.
