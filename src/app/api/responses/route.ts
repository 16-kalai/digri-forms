import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  ROLE_OPTIONS,
  HIRING_INVOLVEMENT_OPTIONS,
  YEARS_EXPERIENCE_OPTIONS,
  PROFILES_PER_WEEK_OPTIONS,
} from "@/lib/questions";

export const runtime = "nodejs";

const submissionSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  email: z.string().trim().email("Valid email required").max(200),
  role: z.enum(ROLE_OPTIONS),
  hiringInvolved: z.enum(HIRING_INVOLVEMENT_OPTIONS),
  yearsExperience: z.union([z.enum(YEARS_EXPERIENCE_OPTIONS), z.literal("")]).optional(),
  profilesPerWeek: z.union([z.enum(PROFILES_PER_WEEK_OPTIONS), z.literal("")]).optional(),
  profileChoice: z.enum(["A", "B"]),
  profileOrder: z.enum(["AB", "BA"]),
  profileReason: z.string().max(2000).optional().default(""),
  resumeChoice: z.enum(["A", "B"]),
  resumeOrder: z.enum(["AB", "BA"]),
  resumeReason: z.string().max(2000).optional().default(""),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const userAgent = req.headers.get("user-agent") ?? null;

  await prisma.response.create({
    data: {
      name: data.name,
      email: data.email,
      role: data.role,
      hiringInvolved: data.hiringInvolved,
      yearsExperience: data.yearsExperience || null,
      profilesPerWeek: data.profilesPerWeek || null,
      profileChoice: data.profileChoice,
      profileOrder: data.profileOrder,
      profileReason: data.profileReason || null,
      resumeChoice: data.resumeChoice,
      resumeOrder: data.resumeOrder,
      resumeReason: data.resumeReason || null,
      userAgent,
    },
  });

  return NextResponse.json({ ok: true });
}
