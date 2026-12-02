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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Workspace architecture

- Keep the shared workspace shell in `src/layout`, route-independent screens in `src/pages`, reusable business UI in `src/components/workspace`, fixtures in `src/mock-data`, and contracts in `src/types` so page routes stay small.
- Keep prototype state in React and use local fixtures only; demo role selection must never imply authentication or authorization.
- Define all visual tokens and workspace styling in `src/styles.css` and use design-system buttons for interactive commands so presentation remains consistent.

- Keep quotation calculations and parameter extraction in separate pure modules; integer-cent arithmetic and immutable quote/version snapshots make pricing deterministic and auditable.
- Access quotation operations through the asynchronous `QuotationService` contract; the isolated in-memory adapter and root-scoped React provider preserve cross-route demo state and can later be replaced by an HTTP adapter without changing page logic.
- Treat price validity as a half-open UTC interval; choose the latest effective start, then highest version sequence, while retaining immutable prior versions so scheduled and historical prices stay traceable.
