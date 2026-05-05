# Quote Generator — Agent Instructions

You are working inside the **WAT framework** (Workflows, Agent, Tools), implemented as a
**Next.js + Tailwind + n8n** stack. This is a quote generation frontend that sends project
details to an n8n workflow and displays a professional quote.

---

## 1. What This Project Does

A user fills in a quote request form on the Next.js frontend. The form data is sent to an
n8n webhook which processes the inputs and returns a professional quote. The result is
displayed immediately on the page.

**Why this exists:** Manually quoting projects is slow and inconsistent. This system
produces a structured, professional quote in seconds based on project description,
estimated hours, and client type.

---

## 2. WAT Framework (This Stack)

### W — Workflows (`workflows/`)
Markdown SOPs describing every automated process in plain language.
Read the relevant SOP before touching any integration code. The SOP is the source of truth
for *what* the n8n workflow does. Code is how the frontend talks to it.

### A — Agent (Claude Code — you)
You are the agent. There is no `agent/` folder.
Read `CLAUDE.md` and the relevant `workflows/*.md` file before starting any work.
Do not guess at the n8n response shape — read the SOP first.

### T — Tools (`tools/`)
TypeScript utilities for tasks that do not belong in a component or API route:
prompt builders, schema validators, test harnesses. Keep tools pure (no side effects,
no API calls) unless the script is explicitly named as a runner.

---

## 3. Folder Structure

```
quote-generator/
├── CLAUDE.md                              ← Read this every session (you are here)
├── .env                                   ← All secrets (never commit)
├── .env.example                           ← Committed template, no real values
├── .gitignore
│
├── workflows/                             ← W: SOPs (read before touching integrations)
│   └── quote-generator.md                ← SOP for the n8n quote workflow
│
├── tools/                                 ← T: Pure utility scripts
│   └── test-quote.ts                     ← Local runner: POST to webhook, log result
│
├── frontend/                              ← Next.js app (deployed to Vercel)
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                       ← Renders QuoteForm + QuoteResult
│   │   └── api/
│   │       └── quote/
│   │           └── route.ts               ← POST: proxies form data to n8n webhook
│   ├── components/
│   │   ├── QuoteForm.tsx                  ← 3-field form: description, hours, clientType
│   │   └── QuoteResult.tsx                ← Renders totalPrice, currency, description
│   └── lib/
│       └── quote-client.ts                ← Typed fetch wrapper for /api/quote
│
├── package.json                           ← Root: shared scripts
└── tsconfig.json                          ← Root TypeScript config (strict)
```

---

## 4. Architecture

```
[User Browser]
    │  fills form, clicks "Get Quote"
    ▼
[Next.js Frontend — Vercel]
    │  POST /api/quote
    │  Body: QuoteInput (JSON)
    ▼
[Next.js API Route — app/api/quote/route.ts]
    │  fetch(N8N_WEBHOOK_URL, { method: "POST", body: payload })
    │  uses N8N_WEBHOOK_URL from server env (never exposed to browser)
    ▼
[n8n Webhook — quote-generator workflow]
    │  Processes projectDescription, estimatedHours, clientType
    │  Returns QuoteResult as JSON
    ▼
[Next.js API Route — receives response]
    │  returns JSON to browser
    ▼
[QuoteResult component]
    renders price, currency, description, optional breakdown
```

**Key decisions:**
- The Next.js API route is a thin proxy — it never calls n8n directly from the browser.
  This avoids CORS issues and keeps `N8N_WEBHOOK_URL` server-side only.
- No database — quotes are displayed and discarded. No persistence in the MVP.
- `N8N_WEBHOOK_URL` never reaches the browser. The API route keeps it server-side.
- All UI work uses the `frontend-design` skill for consistent, high-quality output.
- GitHub MCP is used for all git operations and pushing code.

---

## 5. Quote Schema

### Input (QuoteInput) — what the form collects

| Field              | Type                                  | Required | Notes                                  |
|--------------------|---------------------------------------|----------|----------------------------------------|
| projectDescription | string                                | yes      | What the project involves              |
| estimatedHours     | number                                | yes      | Expected hours to complete             |
| clientType         | "SMB" \| "Enterprise" \| "Startup"   | yes      | Affects pricing logic in n8n           |

### Output (QuoteResult) — what n8n returns

| Field       | Type       | Required | Notes                                       |
|-------------|------------|----------|---------------------------------------------|
| totalPrice  | number     | yes      | Final quoted price                          |
| currency    | string     | yes      | e.g. "USD", "GBP"                           |
| description | string     | yes      | 2–3 sentence summary of the quote           |
| breakdown   | string[]   | no       | Optional line items                         |
| validUntil  | string     | no       | ISO date string, e.g. "2025-06-01"          |

n8n returns this as a raw JSON object. The API route passes it directly to the browser.
Always validate the shape on the frontend before rendering to avoid runtime crashes.

---

## 6. Development Workflow

### Local Setup

```bash
# 1. Install frontend deps
cd frontend && npm install && cd ..

# 2. Copy env template and fill in real values
cp .env.example .env

# 3. Start the Next.js frontend
cd frontend && npm run dev

# 4. Test the webhook directly (no browser needed)
npx tsx tools/test-quote.ts
```

### Required `.env` Variables

```
# n8n
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/quote-generator

# App URL (used by frontend to know its own origin)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Production — Vercel:** Set all vars in Vercel Dashboard > Project > Settings > Environment Variables.
`N8N_WEBHOOK_URL` must be set here (server-side only, no `NEXT_PUBLIC_` prefix).

### Deploying

```bash
# Push to GitHub → Vercel auto-deploys from main branch
git push origin main
```

### Testing

```bash
# Fire the webhook with fixture data and log the result
npx tsx tools/test-quote.ts

# Type-check all TypeScript
npx tsc --noEmit

# Full end-to-end via browser
# Terminal: cd frontend && npm run dev
# Browser: http://localhost:3000 → fill form → click "Get Quote"
```

---

## 7. Key Files — Read These First

Before starting any work, have these files loaded:

1. `CLAUDE.md` — this file (always first)
2. `workflows/quote-generator.md` — SOP for the n8n workflow
3. `frontend/app/api/quote/route.ts` — the proxy to n8n
4. `frontend/components/QuoteForm.tsx` — the input form
5. `frontend/components/QuoteResult.tsx` — the output display

---

## 8. Rules and Conventions

### Naming
- TypeScript files in `tools/` and `lib/`: `camelCase`
- React components: `PascalCase` filenames
- Zod schemas (if added): `camelCase` ending in `Schema`
- Types and interfaces: `PascalCase` (e.g. `QuoteInput`, `QuoteResult`)
- API route folder: `kebab-case` (e.g. `api/quote/`)

### Secrets
- Never hardcode secrets. Never commit `.env`.
- `.env.example` is committed with placeholder values only.
- Local: `.env` at project root.
- Deployed: Vercel project environment variables.
- `N8N_WEBHOOK_URL` is server-side only — never use `NEXT_PUBLIC_` prefix on it.

### TypeScript
- `strict: true` always.
- Import types with `import type` when only the type is needed.
- Validate the n8n response shape before rendering — never trust raw output.

### Frontend
- All UI work uses the `frontend-design` skill. Invoke it before building any component.
- Tailwind only — no inline styles, no CSS modules unless unavoidable.
- Components are in `frontend/components/`. No logic in `page.tsx` beyond composition.

### Git & GitHub
- Use the GitHub MCP for all git operations: staging, committing, pushing, PRs.
- Never commit: `.env`, `node_modules/`, `.next/`
- Commit style: `[scope] short description`
  Examples: `[frontend] add QuoteForm component`, `[api] add quote proxy route`

### Error Handling
- The API route returns `{ ok: false, error: string }` on failure.
  Never let unhandled errors reach the browser as 500s.
- The QuoteResult component handles both `ok: true` and `ok: false` states.
- Log failures: `console.error("[api/quote] webhook failed:", err)`

---

## 9. Skills

### frontend-design
- **When to use:** Any time you are building or modifying a UI component, page, or layout.
- **How to invoke:** Use the `frontend-design` skill before writing any `.tsx` file.
- **Why:** Produces polished, production-quality UI that avoids generic AI aesthetics.

### GitHub MCP
- **When to use:** All git operations — staging files, committing, pushing to remote, creating PRs.
- **Why:** Keeps git operations consistent and auditable through the MCP interface.

---

## 10. Common Problems and Fixes

| Problem | Fix |
|---|---|
| CORS error calling n8n from browser | Never call n8n directly from the browser. Always proxy through `/api/quote`. |
| `N8N_WEBHOOK_URL` undefined in production | Set it in Vercel Dashboard > Environment Variables. No `NEXT_PUBLIC_` prefix. |
| n8n returns unexpected shape | Log raw response in `route.ts` before parsing; check n8n workflow output node. |
| TypeScript errors on QuoteResult props | Ensure the type exported from `lib/quote-client.ts` matches what n8n actually returns. |
| Vercel 500 on `/api/quote` | Check Vercel function logs; confirm `N8N_WEBHOOK_URL` is set and reachable. |
| Form submits but no result shown | Check browser Network tab for `/api/quote` response body; check n8n execution logs. |
