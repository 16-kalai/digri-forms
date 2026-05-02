"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  ROLE_OPTIONS,
  HIRING_INVOLVEMENT_OPTIONS,
  YEARS_EXPERIENCE_OPTIONS,
  PROFILES_PER_WEEK_OPTIONS,
} from "@/lib/questions";

const PdfPane = dynamic(() => import("./PdfPane"), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border-2 border-gray-200 bg-white p-12 text-center text-sm text-gray-500">
      Preparing PDF viewer…
    </div>
  ),
});

type FormState = {
  name: string;
  email: string;
  role: string;
  hiringInvolved: string;
  yearsExperience: string;
  profilesPerWeek: string;
  profileChoice: "" | "A" | "B";
  profileReason: string;
  resumeChoice: "" | "A" | "B";
  resumeReason: string;
};

const initialState: FormState = {
  name: "",
  email: "",
  role: "",
  hiringInvolved: "",
  yearsExperience: "",
  profilesPerWeek: "",
  profileChoice: "",
  profileReason: "",
  resumeChoice: "",
  resumeReason: "",
};

const TOTAL_STEPS = 7;

export default function FormFlow() {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<FormState>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Randomize A/B order per respondent — once on mount
  const [profileOrder] = useState<"AB" | "BA">(() => (Math.random() < 0.5 ? "AB" : "BA"));
  const [resumeOrder] = useState<"AB" | "BA">(() => (Math.random() < 0.5 ? "AB" : "BA"));

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setState((s) => ({ ...s, [key]: value }));

  const profilePanes = useMemo(() => {
    const a = { id: "A" as const, src: "/pdfs/profile-a.pdf", label: "Profile A" };
    const b = { id: "B" as const, src: "/pdfs/profile-b.pdf", label: "Profile B" };
    return profileOrder === "AB" ? [a, b] : [b, a];
  }, [profileOrder]);

  const resumePanes = useMemo(() => {
    const a = { id: "A" as const, src: "/pdfs/resume-a.pdf", label: "Resume A" };
    const b = { id: "B" as const, src: "/pdfs/resume-b.pdf", label: "Resume B" };
    return resumeOrder === "AB" ? [a, b] : [b, a];
  }, [resumeOrder]);

  // Step validation
  const canProceed = (() => {
    switch (step) {
      case 0:
        return state.name.trim().length > 0 && /^\S+@\S+\.\S+$/.test(state.email);
      case 1:
        return state.role !== "";
      case 2:
        return state.hiringInvolved !== "";
      case 3:
      case 4:
        return true; // optional
      case 5:
        return state.profileChoice !== "";
      case 6:
        return state.resumeChoice !== "";
      default:
        return false;
    }
  })();

  const onSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...state,
          profileOrder,
          resumeOrder,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Could not submit your response.");
      }
      setSubmitted(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <svg width="32" height="32" viewBox="0 0 20 20" fill="currentColor" className="text-green-600">
            <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd"/>
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Thank you!</h1>
        <p className="mt-2 text-gray-600">
          Your response has been recorded. We appreciate the time you took to help us.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Recruiter Profile & Resume Study</h1>
        <p className="mt-2 text-sm text-gray-600">
          A short {TOTAL_STEPS}-step study. Should take 3–5 minutes.
        </p>
        <div className="mt-4 flex items-center gap-2">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-blue-600" : "bg-gray-200"
              }`}
            />
          ))}
        </div>
        <div className="mt-2 text-xs text-gray-500">Step {step + 1} of {TOTAL_STEPS}</div>
      </header>

      <main className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-8 shadow-sm">
        {step === 0 && (
          <Section title="Tell us who you are" subtitle="We'll only use your email to follow up if needed.">
            <Field label="Name" required>
              <input
                type="text"
                value={state.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </Field>
            <Field label="Email" required>
              <input
                type="email"
                value={state.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="jane@example.com"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </Field>
          </Section>
        )}

        {step === 1 && (
          <Section title="What best describes you?" required>
            <RadioGroup
              name="role"
              value={state.role}
              options={ROLE_OPTIONS as unknown as string[]}
              onChange={(v) => update("role", v)}
            />
          </Section>
        )}

        {step === 2 && (
          <Section title="Are you involved in hiring decisions?" required>
            <RadioGroup
              name="hiringInvolved"
              value={state.hiringInvolved}
              options={HIRING_INVOLVEMENT_OPTIONS as unknown as string[]}
              onChange={(v) => update("hiringInvolved", v)}
            />
          </Section>
        )}

        {step === 3 && (
          <Section title="Years of experience" subtitle="Optional">
            <RadioGroup
              name="yearsExperience"
              value={state.yearsExperience}
              options={YEARS_EXPERIENCE_OPTIONS as unknown as string[]}
              onChange={(v) => update("yearsExperience", v)}
              allowClear
            />
          </Section>
        )}

        {step === 4 && (
          <Section title="How many candidate profiles do you review per week?" subtitle="Optional">
            <RadioGroup
              name="profilesPerWeek"
              value={state.profilesPerWeek}
              options={PROFILES_PER_WEEK_OPTIONS as unknown as string[]}
              onChange={(v) => update("profilesPerWeek", v)}
              allowClear
            />
          </Section>
        )}

        {step === 5 && (
          <Section
            title="If you had to choose one, which profile would you prefer for evaluating a candidate?"
            subtitle="Compare the two profiles below and pick your preferred one."
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
              {profilePanes.map((p) => (
                <PdfPane
                  key={p.id}
                  src={p.src}
                  label={p.label}
                  selected={state.profileChoice === p.id}
                  onSelect={() => update("profileChoice", p.id)}
                />
              ))}
            </div>
            <div className="mt-6">
              <Field label="Why do you think this is the best? (optional)">
                <textarea
                  rows={3}
                  value={state.profileReason}
                  onChange={(e) => update("profileReason", e.target.value)}
                  placeholder="Tell us in a sentence or two…"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </Field>
            </div>
          </Section>
        )}

        {step === 6 && (
          <Section
            title="Which resume is the best?"
            subtitle="Compare the two resumes and pick the one you'd shortlist."
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
              {resumePanes.map((p) => (
                <PdfPane
                  key={p.id}
                  src={p.src}
                  label={p.label}
                  selected={state.resumeChoice === p.id}
                  onSelect={() => update("resumeChoice", p.id)}
                />
              ))}
            </div>
            <div className="mt-6">
              <Field label="Why do you think this is the best? (optional)">
                <textarea
                  rows={3}
                  value={state.resumeReason}
                  onChange={(e) => update("resumeReason", e.target.value)}
                  placeholder="Tell us in a sentence or two…"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </Field>
            </div>
          </Section>
        )}

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <nav className="mt-8 flex items-center justify-between gap-3 border-t border-gray-200 pt-6">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || submitting}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ← Back
          </button>
          {step < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
              disabled={!canProceed}
              className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continue →
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              disabled={!canProceed || submitting}
              className="rounded-lg bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting…" : "Submit response"}
            </button>
          )}
        </nav>
      </main>
    </div>
  );
}

function Section({
  title,
  subtitle,
  required,
  children,
}: {
  title: string;
  subtitle?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
        {title}
        {required && <span className="ml-2 text-red-500" aria-label="required">*</span>}
      </h2>
      {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function RadioGroup({
  name,
  value,
  options,
  onChange,
  allowClear,
}: {
  name: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  allowClear?: boolean;
}) {
  return (
    <div className="space-y-2">
      {options.map((opt) => {
        const selected = value === opt;
        return (
          <label
            key={opt}
            className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 cursor-pointer transition-all ${
              selected
                ? "border-blue-600 bg-blue-50"
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt}
              checked={selected}
              onChange={() => onChange(opt)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-900">{opt}</span>
          </label>
        );
      })}
      {allowClear && value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="text-xs text-gray-500 hover:text-gray-700 underline"
        >
          Clear selection
        </button>
      )}
    </div>
  );
}
