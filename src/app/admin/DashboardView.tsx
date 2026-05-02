"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import type { Stats } from "./page";

type ResponseRow = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  role: string;
  hiringInvolved: string;
  yearsExperience: string | null;
  profilesPerWeek: string | null;
  profileChoice: string;
  profileOrder: string;
  profileReason: string | null;
  resumeChoice: string;
  resumeOrder: string;
  resumeReason: string | null;
};

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#6b7280"];

export default function DashboardView({
  stats,
  responses,
}: {
  stats: Stats;
  responses: ResponseRow[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState("");

  const filtered = responses.filter((r) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.role.toLowerCase().includes(q) ||
      (r.profileReason?.toLowerCase().includes(q) ?? false) ||
      (r.resumeReason?.toLowerCase().includes(q) ?? false)
    );
  });

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const profilePct = stats.total
    ? Math.round((stats.profileA / stats.total) * 100)
    : 0;
  const resumePct = stats.total
    ? Math.round((stats.resumeA / stats.total) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-xs text-gray-500">Recruiter Profile & Resume Study</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/api/admin/export"
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Export CSV
            </a>
            <button
              onClick={logout}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Kpi title="Total responses" value={stats.total} />
          <Kpi
            title="Profile A wins"
            value={`${stats.profileA} (${profilePct}%)`}
            sub={`Profile B: ${stats.profileB} (${100 - profilePct}%)`}
          />
          <Kpi
            title="Resume A wins"
            value={`${stats.resumeA} (${resumePct}%)`}
            sub={`Resume B: ${stats.resumeB} (${100 - resumePct}%)`}
          />
          <Kpi
            title="Multi-page vs 1-page resume"
            value={resumePct >= 50 ? `Multi-page leads (${resumePct}%)` : `1-page leads (${100 - resumePct}%)`}
            sub="Resume A is multi-page; B is 1-page"
          />
        </div>

        {/* Side-bias warning */}
        {stats.total > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            <strong>Side-bias check (A&apos;s win rate by display order):</strong>
            <span className="ml-2">
              Profile — A picked when shown on left:{" "}
              {pct(stats.bias.profile.aWhenLeft, stats.bias.profile.leftSeen)}, on right:{" "}
              {pct(stats.bias.profile.aWhenRight, stats.bias.profile.rightSeen)}.
            </span>
            <span className="ml-2">
              Resume — A picked when shown on left:{" "}
              {pct(stats.bias.resume.aWhenLeft, stats.bias.resume.leftSeen)}, on right:{" "}
              {pct(stats.bias.resume.aWhenRight, stats.bias.resume.rightSeen)}.
            </span>
          </div>
        )}

        {/* Role + hiring distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Who responded? (Role)">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={stats.byRole}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {stats.byRole.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Hiring involvement">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.byHiring}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Profile choice + resume choice by role */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Profile A vs B — by role">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.profileByRole}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="A" stackId="x" fill="#2563eb" name="Profile A" />
                <Bar dataKey="B" stackId="x" fill="#10b981" name="Profile B" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Resume A vs B — by role">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.resumeByRole}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="A" stackId="x" fill="#2563eb" name="Resume A (multi-page)" />
                <Bar dataKey="B" stackId="x" fill="#f59e0b" name="Resume B (1-page)" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Years + per-week */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Years of experience">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats.byYears}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Profiles reviewed per week">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats.byPerWeek}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#ec4899" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Responses table */}
        <Card title={`Responses (${filtered.length})`}>
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search by name, email, role, or reason…"
            className="mb-4 w-full max-w-md rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Role</th>
                  <th className="px-3 py-2">Hiring</th>
                  <th className="px-3 py-2">Yrs</th>
                  <th className="px-3 py-2">Per/wk</th>
                  <th className="px-3 py-2">Profile</th>
                  <th className="px-3 py-2">Resume</th>
                  <th className="px-3 py-2">Why profile?</th>
                  <th className="px-3 py-2">Why resume?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={11} className="px-3 py-8 text-center text-gray-400">
                      No responses yet.
                    </td>
                  </tr>
                )}
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 whitespace-nowrap text-gray-500">
                      {new Date(r.createdAt).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 font-medium text-gray-900">{r.name}</td>
                    <td className="px-3 py-2 text-gray-600">{r.email}</td>
                    <td className="px-3 py-2">{r.role}</td>
                    <td className="px-3 py-2 text-xs">{r.hiringInvolved}</td>
                    <td className="px-3 py-2">{r.yearsExperience ?? "—"}</td>
                    <td className="px-3 py-2">{r.profilesPerWeek ?? "—"}</td>
                    <td className="px-3 py-2">
                      <span className={badge(r.profileChoice)}>{r.profileChoice}</span>{" "}
                      <span className="text-xs text-gray-400">({r.profileOrder})</span>
                    </td>
                    <td className="px-3 py-2">
                      <span className={badge(r.resumeChoice)}>{r.resumeChoice}</span>{" "}
                      <span className="text-xs text-gray-400">({r.resumeOrder})</span>
                    </td>
                    <td className="px-3 py-2 max-w-xs text-gray-700">
                      {r.profileReason || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-3 py-2 max-w-xs text-gray-700">
                      {r.resumeReason || <span className="text-gray-300">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}

function Kpi({ title, value, sub }: { title: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="text-xs font-medium uppercase tracking-wider text-gray-500">{title}</div>
      <div className="mt-2 text-2xl font-bold text-gray-900">{value}</div>
      {sub && <div className="mt-1 text-xs text-gray-500">{sub}</div>}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-900">{title}</h3>
      {children}
    </div>
  );
}

function badge(choice: string) {
  return choice === "A"
    ? "inline-flex items-center rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700"
    : "inline-flex items-center rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700";
}

function pct(n: number, total: number) {
  if (!total) return "—";
  return `${Math.round((n / total) * 100)}%`;
}
