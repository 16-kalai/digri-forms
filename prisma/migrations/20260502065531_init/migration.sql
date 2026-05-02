-- CreateTable
CREATE TABLE "Response" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "hiringInvolved" TEXT NOT NULL,
    "yearsExperience" TEXT,
    "profilesPerWeek" TEXT,
    "profileChoice" TEXT NOT NULL,
    "profileOrder" TEXT NOT NULL,
    "profileReason" TEXT,
    "resumeChoice" TEXT NOT NULL,
    "resumeOrder" TEXT NOT NULL,
    "resumeReason" TEXT,
    "userAgent" TEXT
);
