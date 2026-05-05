"use client";

import type { QuoteResult as QuoteResultType } from "@/lib/quote-client";

const CLIENT_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  SMB: { label: "SMB", color: "bg-blue-50 text-blue-700 ring-blue-200/60" },
  Startup: { label: "Startup", color: "bg-violet-50 text-violet-700 ring-violet-200/60" },
  Enterprise: { label: "Enterprise", color: "bg-amber-50 text-amber-700 ring-amber-200/60" },
};

interface QuoteResultProps {
  result: QuoteResultType;
  clientType: string;
  onReset: () => void;
}

function formatPrice(price: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `${currency} ${price.toLocaleString()}`;
  }
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function QuoteResult({ result, clientType, onReset }: QuoteResultProps) {
  const badge = CLIENT_TYPE_LABELS[clientType] ?? {
    label: clientType,
    color: "bg-slate-50 text-slate-700 ring-slate-200/60",
  };

  return (
    <div className="w-full max-w-md animate-slide-up">
      {/* Brand */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 mb-4 shadow-lg shadow-indigo-200">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">QuoteGen</h1>
        <p className="mt-1 text-sm text-slate-500">Your quote is ready</p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">

        {/* Price header */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 px-8 py-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-slate-400 mb-1">
                Total Estimate
              </p>
              <p className="text-4xl font-bold text-white tracking-tight">
                {formatPrice(result.totalPrice, result.currency)}
              </p>
              <p className="text-sm text-slate-400 mt-1">{result.currency}</p>
            </div>
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${badge.color}`}>
              {badge.label}
            </span>
          </div>

          {/* Ready checkmark */}
          <div className="mt-5 flex items-center gap-2">
            <div className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500">
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-xs text-slate-400">Quote generated</span>
          </div>
        </div>

        {/* Body */}
        <div className="px-8 py-6 space-y-5">

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
              Summary
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{result.description}</p>
          </div>

          {/* Breakdown */}
          {result.breakdown && result.breakdown.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                What&apos;s Included
              </h3>
              <ul className="space-y-1.5">
                {result.breakdown.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <svg className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Valid until */}
          {result.validUntil && (
            <div className="flex items-center gap-2 text-xs text-slate-400 pt-1 border-t border-slate-100">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Valid until {formatDate(result.validUntil)}
            </div>
          )}
        </div>
      </div>

      {/* Reset */}
      <button
        onClick={onReset}
        className="mt-4 w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Generate New Quote
      </button>

      <p className="mt-4 text-center text-xs text-slate-400">
        Quotes are indicative. Final pricing subject to scoping.
      </p>
    </div>
  );
}
