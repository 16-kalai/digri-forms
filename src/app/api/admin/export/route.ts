import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const responses = await prisma.response.findMany({
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "id",
    "createdAt",
    "name",
    "email",
    "role",
    "hiringInvolved",
    "yearsExperience",
    "profilesPerWeek",
    "profileChoice",
    "profileOrder",
    "profileReason",
    "resumeChoice",
    "resumeOrder",
    "resumeReason",
    "userAgent",
  ];

  const lines = [headers.join(",")];
  for (const r of responses) {
    lines.push(
      headers
        .map((h) => csvEscape((r as unknown as Record<string, unknown>)[h]))
        .join(","),
    );
  }

  const body = lines.join("\n");
  const filename = `responses-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
