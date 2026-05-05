export interface QuoteInput {
  projectDescription: string;
  estimatedHours: number;
  clientType: "SMB" | "Enterprise" | "Startup";
}

export interface QuoteResult {
  totalPrice: number;
  currency: string;
  description: string;
  breakdown?: string[];
  validUntil?: string;
}

export type QuoteResponse =
  | { ok: true; data: QuoteResult }
  | { ok: false; error: string };

export async function requestQuote(input: QuoteInput): Promise<QuoteResponse> {
  try {
    const res = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok) {
      return { ok: false, error: json.error ?? "Request failed" };
    }
    return { ok: true, data: json as QuoteResult };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}
