"use client";

import { useState } from "react";
import type { QuoteInput } from "@/lib/quote-client";

interface QuoteFormProps {
  onSubmit: (input: QuoteInput) => void;
  loading: boolean;
  error?: string;
}

export default function QuoteForm({ onSubmit, loading, error }: QuoteFormProps) {
  const [form, setForm] = useState<QuoteInput>({
    projectDescription: "",
    estimatedHours: 0,
    clientType: "SMB",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <div className="w-full max-w-md">
      {/* Brand */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 mb-4 shadow-lg shadow-indigo-200">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">QuoteGen</h1>
        <p className="mt-1 text-sm text-slate-500">Get a professional estimate in seconds</p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-8">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Project Description */}
          <div>
            <label htmlFor="projectDescription" className="block text-sm font-medium text-slate-700 mb-1.5">
              Project Description
            </label>
            <textarea
              id="projectDescription"
              rows={4}
              required
              placeholder="Describe what you'd like to build — features, scope, goals..."
              value={form.projectDescription}
              onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none"
            />
          </div>

          {/* Estimated Hours */}
          <div>
            <label htmlFor="estimatedHours" className="block text-sm font-medium text-slate-700 mb-1.5">
              Estimated Hours
            </label>
            <div className="relative">
              <input
                id="estimatedHours"
                type="number"
                min={1}
                required
                placeholder="e.g. 40"
                value={form.estimatedHours || ""}
                onChange={(e) => setForm({ ...form, estimatedHours: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 pr-14"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                hrs
              </span>
            </div>
          </div>

          {/* Client Type */}
          <div>
            <label htmlFor="clientType" className="block text-sm font-medium text-slate-700 mb-1.5">
              Client Type
            </label>
            <div className="relative">
              <select
                id="clientType"
                value={form.clientType}
                onChange={(e) =>
                  setForm({ ...form, clientType: e.target.value as QuoteInput["clientType"] })
                }
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition-colors outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
              >
                <option value="SMB">SMB — Small &amp; medium business</option>
                <option value="Startup">Startup — Early-stage company</option>
                <option value="Enterprise">Enterprise — Large organisation</option>
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">Client type affects pricing tiers</p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-100 px-4 py-3">
              <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-all hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating quote…
              </>
            ) : (
              <>
                Generate Quote
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>

      <p className="mt-4 text-center text-xs text-slate-400">
        Quotes are indicative. Final pricing subject to scoping.
      </p>
    </div>
  );
}
