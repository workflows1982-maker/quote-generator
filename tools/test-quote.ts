/**
 * Local test runner — fires the n8n webhook directly with fixture data and logs the result.
 * Usage: npx tsx tools/test-quote.ts
 * Requires: N8N_WEBHOOK_URL in .env
 */

import { config } from "dotenv";
config();

const WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;
if (!WEBHOOK_URL) {
  console.error("❌  N8N_WEBHOOK_URL is not set. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const fixture = {
  projectDescription:
    "Build a SaaS dashboard with user authentication, analytics charts, and a billing page integrated with Stripe.",
  estimatedHours: 80,
  clientType: "Startup" as const,
};

console.log("→ Sending request to:", WEBHOOK_URL);
console.log("→ Payload:", JSON.stringify(fixture, null, 2));
console.log();

const res = await fetch(WEBHOOK_URL, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(fixture),
});

const raw = await res.text();

if (!res.ok) {
  console.error("❌  Webhook returned", res.status);
  console.error(raw);
  process.exit(1);
}

try {
  const data = JSON.parse(raw);
  console.log("✅  Quote received:");
  console.log(JSON.stringify(data, null, 2));
} catch {
  console.error("❌  Response was not valid JSON:");
  console.error(raw);
  process.exit(1);
}
