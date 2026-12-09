# Floo

Guided hosting and database provider: golive has no automated Floo adapter yet, so setup follows
[guided.md](guided.md) and golive still verifies the result from outside. Nothing here is
live-validated by golive; a deployment is proven only by the checks in step 5, not by a tool
reporting success.

Floo runs production web apps that an agent builds: hosting, managed Postgres, sign-in for people
and agents, scheduled jobs, file storage, secrets/env and logs in one account. Its control surface
is a remote MCP server, not a CLI: `https://api.getfloo.com/mcp` (Streamable HTTP), authenticated
with OAuth or an `Authorization: Bearer` header carrying the human's Floo API key (`FLOO_KEY`).
See the [MCP guide](https://getfloo.com/docs/guides/mcp).

1. Have the human connect their Floo account through the MCP server's OAuth flow, or enter their
   Floo API key privately as `FLOO_KEY` (on macOS, `credentials --prompt FLOO_KEY --json` for
   private native entry; follow [How the human connects accounts](../SKILL.md#how-the-human-connects-accounts)
   for fallback, replacement and cancellation). Never print or inspect the key, pass it on argv,
   or ask for a chat paste. Floo offers a 7-day free trial; never automate a purchase or a plan
   change.
2. Before any write, use metadata-only MCP calls to identify the exact Floo account and the app
   this repo maps to (adopt the existing app when there is one; do not create a second app for the
   same repo). Do not call MCP operations that return secret values, connection strings or
   one-time credentials into the agent context; the Postgres connection string goes straight
   into the app's server-only env (`DATABASE_URL`) through Floo's own env/secret settings.
3. Show the plan's account, app, region (when Floo reports one) and env names, obtain explicit
   approval, then apply through the MCP server or the Floo dashboard: create or select the app,
   provision its managed Postgres, set the env the app needs, and deploy. A failed or timed-out
   create or deploy may still have succeeded: re-read the app's state before retrying, and never
   create a duplicate app to inspect an error.
4. Floo supplies both axes for this stack: hosting (`hosting=floo`) and the app's Postgres
   (`db=floo`). It does not replace an existing app's separate database or Auth provider unless
   the human chooses that migration as its own approved step; changing hosting alone does not
   migrate data.
5. Verify from outside: the production URL answers over HTTPS, `env-parity` names match what the
   plan approved (never values), and the deployed app can reach its Postgres (a real app request
   that reads the database, not just a successful deploy response). Database connectivity alone
   does not prove migrations, schema or user isolation.

`doctor` returning `ok: false` for Floo is expected while it is a guided provider; it does not
mean the human needs to log in again. Record the app identity and the evidence each check
actually produced, and leave skipped checks skipped.
