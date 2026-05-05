# Workflow SOP: Quote Generator

## Purpose
Receive a project quote request from the frontend, calculate a professional estimate,
and return a structured quote object.

## Trigger
**Webhook node** — POST request from the Next.js API route at `/api/quote`.

Set to: `Respond to Webhook → Using Respond to Webhook Node`

## Input Payload (from frontend)

```json
{
  "projectDescription": "Build an e-commerce platform with Stripe integration",
  "estimatedHours": 80,
  "clientType": "SMB"
}
```

| Field              | Type                                | Notes                       |
|--------------------|-------------------------------------|-----------------------------|
| projectDescription | string                              | Free-text project overview  |
| estimatedHours     | number                              | Hours estimate from client  |
| clientType         | "SMB" \| "Enterprise" \| "Startup" | Determines pricing tier     |

## Pricing Tiers

| Client Type | Rate (per hour) | Notes                         |
|-------------|-----------------|-------------------------------|
| SMB         | $75–$100        | Standard commercial rate      |
| Startup     | $60–$80         | Early-stage friendly pricing  |
| Enterprise  | $120–$150       | Enterprise SLA included       |

## Workflow Steps

1. **Webhook** — receives POST, extracts `projectDescription`, `estimatedHours`, `clientType`
2. **Set node** — calculate `totalPrice` based on `estimatedHours × rate` for the client type
3. **AI Agent / Claude node** — generate `description` and `breakdown` from the project description
   - Prompt: "Given this project: {projectDescription}, write a 2–3 sentence professional quote summary and 3–5 line items for what's included."
4. **Set node** — assemble final response object
5. **Respond to Webhook** — return JSON response

## Output Payload (returned to frontend)

```json
{
  "totalPrice": 7500,
  "currency": "USD",
  "description": "This quote covers the full development of your e-commerce platform including Stripe payment integration, product catalogue, and checkout flow.",
  "breakdown": [
    "UI/UX Design & Prototyping",
    "Frontend Development (React)",
    "Stripe Payment Integration",
    "Backend API & Database",
    "Testing & QA"
  ],
  "validUntil": "2025-06-01"
}
```

| Field       | Type     | Required | Notes                            |
|-------------|----------|----------|----------------------------------|
| totalPrice  | number   | yes      | Calculated price                 |
| currency    | string   | yes      | e.g. "USD"                       |
| description | string   | yes      | AI-generated summary             |
| breakdown   | string[] | no       | Line items (3–5 recommended)     |
| validUntil  | string   | no       | ISO date, 30 days from today     |

## Error Handling

- If the webhook fails to process, n8n should return HTTP 500 with `{ "error": "..." }`
- The Next.js API route will surface this as a `502` to the browser
- The frontend displays the error message in the form

## Testing

Trigger manually via curl:
```bash
curl -X POST https://your-n8n-instance.com/webhook/quote-generator \
  -H "Content-Type: application/json" \
  -d '{"projectDescription":"Build a SaaS dashboard","estimatedHours":60,"clientType":"Startup"}'
```

Or use `tools/test-quote.ts` from the project root.

## n8n Workflow ID / URL

> Fill in once deployed:
> - Workflow ID: `___`
> - Webhook path: `/webhook/quote-generator`
> - Production URL: `https://___`
