"use client";

import { useState } from "react";
import QuoteForm from "@/components/QuoteForm";
import QuoteResult from "@/components/QuoteResult";
import { requestQuote } from "@/lib/quote-client";
import type { QuoteInput, QuoteResult as QuoteResultType } from "@/lib/quote-client";

type State =
  | { status: "idle" }
  | { status: "loading"; input: QuoteInput }
  | { status: "result"; input: QuoteInput; data: QuoteResultType }
  | { status: "error"; input: QuoteInput; message: string };

export default function Home() {
  const [state, setState] = useState<State>({ status: "idle" });

  async function handleSubmit(input: QuoteInput) {
    setState({ status: "loading", input });
    const res = await requestQuote(input);
    if (res.ok) {
      setState({ status: "result", input, data: res.data });
    } else {
      setState({ status: "error", input, message: res.error });
    }
  }

  function handleReset() {
    setState({ status: "idle" });
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
      {state.status === "result" ? (
        <QuoteResult
          result={state.data}
          clientType={state.input.clientType}
          onReset={handleReset}
        />
      ) : (
        <QuoteForm
          onSubmit={handleSubmit}
          loading={state.status === "loading"}
          error={state.status === "error" ? state.message : undefined}
        />
      )}
    </main>
  );
}
