import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import DashboardView from "./DashboardView";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAuthed())) {
    redirect("/admin/login");
  }

  const responses = await prisma.response.findMany({
    orderBy: { createdAt: "desc" },
  });

  const stats = computeStats(responses);

  return <DashboardView stats={stats} responses={responses.map(serialize)} />;
}

function serialize(r: Awaited<ReturnType<typeof prisma.response.findMany>>[number]) {
  return {
    ...r,
    createdAt: r.createdAt.toISOString(),
  };
}

type Response = Awaited<ReturnType<typeof prisma.response.findMany>>[number];

function computeStats(responses: Response[]) {
  const total = responses.length;
  const profileA = responses.filter((r) => r.profileChoice === "A").length;
  const profileB = total - profileA;
  const resumeA = responses.filter((r) => r.resumeChoice === "A").length;
  const resumeB = total - resumeA;

  const byRole = countBy(responses, (r) => r.role);
  const byHiring = countBy(responses, (r) => r.hiringInvolved);
  const byYears = countBy(responses, (r) => r.yearsExperience ?? "(not answered)");
  const byPerWeek = countBy(responses, (r) => r.profilesPerWeek ?? "(not answered)");

  const profileByRole = crossTab(responses, (r) => r.role, (r) => r.profileChoice);
  const resumeByRole = crossTab(responses, (r) => r.role, (r) => r.resumeChoice);

  // Order/side bias: when shown on left vs right, did A still win?
  const profileLeftSeen = responses.filter((r) => r.profileOrder === "AB");
  const profileRightSeen = responses.filter((r) => r.profileOrder === "BA");
  const profileAWhenLeft = profileLeftSeen.filter((r) => r.profileChoice === "A").length;
  const profileAWhenRight = profileRightSeen.filter((r) => r.profileChoice === "A").length;

  const resumeLeftSeen = responses.filter((r) => r.resumeOrder === "AB");
  const resumeRightSeen = responses.filter((r) => r.resumeOrder === "BA");
  const resumeAWhenLeft = resumeLeftSeen.filter((r) => r.resumeChoice === "A").length;
  const resumeAWhenRight = resumeRightSeen.filter((r) => r.resumeChoice === "A").length;

  return {
    total,
    profileA,
    profileB,
    resumeA,
    resumeB,
    byRole,
    byHiring,
    byYears,
    byPerWeek,
    profileByRole,
    resumeByRole,
    bias: {
      profile: {
        leftSeen: profileLeftSeen.length,
        rightSeen: profileRightSeen.length,
        aWhenLeft: profileAWhenLeft,
        aWhenRight: profileAWhenRight,
      },
      resume: {
        leftSeen: resumeLeftSeen.length,
        rightSeen: resumeRightSeen.length,
        aWhenLeft: resumeAWhenLeft,
        aWhenRight: resumeAWhenRight,
      },
    },
  };
}

function countBy<T>(arr: T[], keyFn: (item: T) => string) {
  const map = new Map<string, number>();
  for (const item of arr) {
    const k = keyFn(item);
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
}

function crossTab<T>(arr: T[], keyFn: (item: T) => string, choiceFn: (item: T) => string) {
  const map = new Map<string, { name: string; A: number; B: number }>();
  for (const item of arr) {
    const k = keyFn(item);
    const choice = choiceFn(item);
    const existing = map.get(k) ?? { name: k, A: 0, B: 0 };
    if (choice === "A") existing.A++;
    else if (choice === "B") existing.B++;
    map.set(k, existing);
  }
  return Array.from(map.values());
}

export type Stats = ReturnType<typeof computeStats>;
