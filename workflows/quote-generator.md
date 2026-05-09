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

1. **Webhook** — POST trigger, path `quote-generator`. Response Mode: *Using 'Respond to Webhook' Node*. Body lives at `$json.body`.
2. **Basic LLM Chain** — wired to:
   - **Anthropic Chat Model** sub-node (model: `claude-sonnet-4-6` or latest, temperature 0.4)
   - **Structured Output Parser** sub-node enforcing the schema below

   **System prompt:**
   ```
   You are a professional quoting assistant for a software agency.
   Given a project description, estimated hours, and client type, return ONLY a JSON
   object — no markdown fences, no commentary.

   Pick the hourly rate within the range for the client type, based on project complexity:
   - SMB: 75–100 USD/hr
   - Startup: 60–80 USD/hr
   - Enterprise: 120–150 USD/hr

   JSON shape:
   {
     "rate": number,
     "description": "2–3 sentence professional summary",
     "breakdown": ["3–5 short line items"],
     "currency": "USD"
   }
   ```

   **User prompt:**
   ```
   Project: {{ $json.body.projectDescription }}
   Hours: {{ $json.body.estimatedHours }}
   Client type: {{ $json.body.clientType }}
   ```

3. **Code node — Assemble Quote** (JavaScript):
   ```javascript
   const ai = $input.first().json.output ?? $input.first().json;
   const body = $('Webhook').first().json.body;

   const totalPrice = Number((ai.rate * Number(body.estimatedHours)).toFixed(2));
   const validUntil = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];

   return [{
     json: {
       totalPrice,
       currency: ai.currency || 'USD',
       description: ai.description,
       breakdown: ai.breakdown,
       validUntil
     }
   }];
   ```

4. **Respond to Webhook** — Respond With: *JSON*, Response Body: `={{ $json }}`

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

- Workflow ID: `1EI6QiuNxfWcwljE`
- Webhook path: `/webhook/quote-generator`
- Production URL: `https://workflows1982.app.n8n.cloud/webhook/quote-generator`
- n8n instance: `https://workflows1982.app.n8n.cloud`
- Anthropic credential: `Anthropic account` (id `TthydDryR4TOoSi7`)
- Deployed: 2026-05-08
