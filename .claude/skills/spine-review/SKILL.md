---
name: spine-review
description: Audit the backend and API layer of any project in Quin's portfolio. Covers Supabase schema and RLS, Netlify serverless functions, Anthropic SDK proxy patterns, external API surface (Bottle360, Block55, RedChirp, Anthropic), and data flow between layers. Activate when the user says "spine review," "review the backend," "audit the API layer," "check my Supabase setup," "review my serverless functions," or when finishing a backend feature before deploying. Also activate when adding a new external API integration, changing RLS policies, modifying a Netlify function, or before any production push that touched server-side code. Use this for BlueprintWater (Supabase-heavy), Dental AI (Anthropic proxy), Casa Staff Portal (Netlify functions), and any future project with a backend layer.
---

# Spine Review

Audit the backend and API layer of a project. Domain: API surface, data flow, secrets management, query safety, and serverless function hygiene. This is not a security audit (that is Warden's domain) and not a frontend review (that is a separate concern). This is the plumbing.

## What Spine Owns

- Supabase: schema design, RLS policies, query performance, edge functions
- Netlify serverless functions: structure, secrets handling, error handling, cold start risk
- Anthropic SDK proxy: key isolation, prompt injection surface, response handling
- External API integrations: Bottle360, Block55, RedChirp, any third-party
- Data flow between layers: what leaves the client, what hits the server, what hits the database

## Review Checklist

### Secrets and Key Isolation

- [ ] No API keys in client-side code, environment variables, or public repos
- [ ] Anthropic API key is handled server-side only (Netlify function or edge function)
- [ ] Supabase anon key is public by design; confirm RLS is doing the actual access control
- [ ] Service role key is never exposed to the browser under any condition
- [ ] `.env` files are in `.gitignore`; confirm no key has ever been committed (check git log if suspicious)
- [ ] Netlify environment variables are set in the Netlify dashboard, not hardcoded

### Supabase Schema

- [ ] Tables have explicit primary keys
- [ ] Foreign key relationships are defined, not implied by naming convention
- [ ] Indexes exist on columns used in WHERE clauses or joins (especially user_id, created_at, status)
- [ ] No unbounded queries: every list query has a limit
- [ ] Timestamps use `timestamptz`, not `timestamp` (timezone awareness matters)
- [ ] Soft delete pattern is consistent: if using `deleted_at`, confirm it is filtered everywhere
- [ ] Migrations are tracked; no schema changes applied directly to production without a migration file

### Row Level Security

- [ ] RLS is enabled on every table that holds user data
- [ ] Default deny: confirm there is no policy gap that allows unauthenticated reads
- [ ] Policies are tested, not just written; test with a non-owner user token
- [ ] Service role bypasses RLS by design; confirm service role is only used in trusted server contexts
- [ ] Public tables (if any) are intentional and documented

### Netlify Serverless Functions

- [ ] Each function does one thing
- [ ] Functions return consistent error shapes: `{ error: string, status: number }`
- [ ] No function imports secrets from the client request; secrets come from `process.env`
- [ ] Cold start risk is acknowledged for functions on the critical path (auth, checkout, AI calls)
- [ ] Timeouts are set appropriately; Anthropic calls can be slow, default 10s may not be enough
- [ ] CORS headers are explicit, not wildcard, unless the endpoint is genuinely public
- [ ] HTTP method is validated; a POST handler should reject GET requests

### Anthropic SDK Proxy Pattern

- [ ] API key is in `process.env.ANTHROPIC_API_KEY`, set in Netlify dashboard
- [ ] System prompt is constructed server-side, not passed from the client
- [ ] Client cannot override the system prompt or model via request body
- [ ] `max_tokens` is set; never leave it unbounded
- [ ] Model is pinned to a specific version string, not "latest"
- [ ] Response is validated before returning to client; handle `content[0].text` safely
- [ ] Streaming responses (if used) have proper error handling mid-stream
- [ ] Prompt injection risk: if user input reaches the prompt, confirm it is sanitized or sandboxed

### External API Integrations

For each external API (Bottle360, Block55, RedChirp, others):

- [ ] Credentials are in environment variables, not hardcoded
- [ ] API calls are wrapped in try/catch with meaningful error messages
- [ ] Rate limits are documented; confirm the integration won't hammer limits under normal load
- [ ] Webhook endpoints (if any) validate the source before processing
- [ ] Failure modes are handled gracefully: what does the UI show if Bottle360 is down?

### Data Flow Audit

Walk the request from client to response:

1. What does the client send? Is any of it sensitive?
2. Does the serverless function validate the shape of the request before using it?
3. Does the Supabase query use RLS, or does it use the service role? Is that the right choice?
4. What is returned to the client? Is any of it over-exposed (e.g., returning full user rows when only name is needed)?
5. Is the response cached anywhere it should not be?

### Performance Signals

These are not blockers but flag them:

- Supabase queries that SELECT * when only a few columns are needed
- N+1 patterns: a query inside a loop
- No pagination on list endpoints
- Serverless functions that make multiple sequential Supabase calls that could be batched

## Project-Specific Context

### BlueprintWater

Supabase is the primary backend. RLS is critical because calculator scenarios are user-specific. Team license model means users belong to organizations; confirm org-scoped RLS policies exist and are tested. Connor's calculator formulas ship as server-side logic only; no formula logic in client JS.

### Dental AI

The Anthropic proxy function in Netlify is the spine. Two system prompt tracks (patient and professional) must be selected server-side based on a validated parameter, not a free-form client string. Voice input from Web Speech API never reaches the prompt verbatim without sanitization.

### Casa Staff Portal

Multiple venue contexts (TR, 1629, ANIM). Access tier logic (Quin super admin, Esteban Animante-scoped, Jason scheduler) should be enforced at the data layer, not just the UI layer.

### 1629-POS

PIN-based auth means the PIN never leaves the server in plaintext. Confirm PINs are hashed in Supabase. Schedule data is admin-only; read-only staff view must be enforced by RLS, not just by hiding UI elements.

## Output Format

For each section reviewed, report:

**Pass:** what is clean and why it is fine to ship
**Flag:** what needs attention before deploy (not a blocker if minor, but document it)
**Block:** what must be fixed before this goes to production

End with a one-paragraph summary of overall spine health and the top two or three things to address if time is short.
