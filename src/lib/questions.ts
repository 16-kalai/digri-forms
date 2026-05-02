export const ROLE_OPTIONS = [
  "Recruiter",
  "HR Professional",
  "Placement Officer",
  "Hiring Manager",
  "Founder",
  "Student",
  "Other",
] as const;

export const HIRING_INVOLVEMENT_OPTIONS = [
  "Yes — directly shortlist/select",
  "Sometimes involved",
  "Not involved",
] as const;

export const YEARS_EXPERIENCE_OPTIONS = ["0–1", "1–3", "3–5", "5+"] as const;

export const PROFILES_PER_WEEK_OPTIONS = ["0–10", "10–50", "50–100", "100+"] as const;

export type Role = (typeof ROLE_OPTIONS)[number];
export type HiringInvolvement = (typeof HIRING_INVOLVEMENT_OPTIONS)[number];
export type YearsExperience = (typeof YEARS_EXPERIENCE_OPTIONS)[number];
export type ProfilesPerWeek = (typeof PROFILES_PER_WEEK_OPTIONS)[number];
