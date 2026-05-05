import { NextRequest, NextResponse } from "next/server";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export async function POST(req: NextRequest) {
  try {
    const webhookUrl = requireEnv("N8N_WEBHOOK_URL");
    const body = await req.json();

    console.log("[api/quote] proxying request to n8n webhook");

    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      console.error("[api/quote] n8n returned error:", upstream.status, data);
      return NextResponse.json(
        { ok: false, error: "Upstream webhook error" },
        { status: 502 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("[api/quote] failed:", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Internal error" },
      { status: 500 }
    );
  }
}
