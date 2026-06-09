-- V5: modul Lain-lain untuk Data Arwah, Data Bacaan, dan catatan tambahan keluarga.
CREATE TYPE "ReadingCategory" AS ENUM ('DOA', 'TAHLIL', 'YASIN', 'SHALAWAT', 'DZIKIR', 'LAINNYA');
CREATE TYPE "OtherNoteCategory" AS ENUM ('UMUM', 'AGENDA', 'SEJARAH', 'CATATAN', 'KEUANGAN', 'LAINNYA');

CREATE TABLE "Memorial" (
    "id" TEXT NOT NULL,
    "deceasedName" TEXT NOT NULL,
    "personId" TEXT,
    "branchId" TEXT,
    "generation" INTEGER,
    "deathDate" TIMESTAMP(3),
    "deathPlace" TEXT,
    "graveLocation" TEXT,
    "region" TEXT,
    "prayerNote" TEXT,
    "notes" TEXT,
    "visibility" "DocumentVisibility" NOT NULL DEFAULT 'MEMBERS',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Memorial_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ReadingText" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "ReadingCategory" NOT NULL DEFAULT 'DOA',
    "arabicText" TEXT,
    "latinText" TEXT,
    "translation" TEXT,
    "sourceNote" TEXT,
    "notes" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "visibility" "DocumentVisibility" NOT NULL DEFAULT 'MEMBERS',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReadingText_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OtherNote" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "OtherNoteCategory" NOT NULL DEFAULT 'UMUM',
    "content" TEXT NOT NULL,
    "branchId" TEXT,
    "visibility" "DocumentVisibility" NOT NULL DEFAULT 'MEMBERS',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OtherNote_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Memorial_deceasedName_idx" ON "Memorial"("deceasedName");
CREATE INDEX "Memorial_personId_idx" ON "Memorial"("personId");
CREATE INDEX "Memorial_branchId_idx" ON "Memorial"("branchId");
CREATE INDEX "Memorial_generation_idx" ON "Memorial"("generation");
CREATE INDEX "Memorial_region_idx" ON "Memorial"("region");
CREATE INDEX "Memorial_visibility_idx" ON "Memorial"("visibility");
CREATE INDEX "ReadingText_title_idx" ON "ReadingText"("title");
CREATE INDEX "ReadingText_category_idx" ON "ReadingText"("category");
CREATE INDEX "ReadingText_isActive_idx" ON "ReadingText"("isActive");
CREATE INDEX "ReadingText_visibility_idx" ON "ReadingText"("visibility");
CREATE INDEX "OtherNote_title_idx" ON "OtherNote"("title");
CREATE INDEX "OtherNote_category_idx" ON "OtherNote"("category");
CREATE INDEX "OtherNote_branchId_idx" ON "OtherNote"("branchId");
CREATE INDEX "OtherNote_visibility_idx" ON "OtherNote"("visibility");

ALTER TABLE "Memorial" ADD CONSTRAINT "Memorial_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Memorial" ADD CONSTRAINT "Memorial_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OtherNote" ADD CONSTRAINT "OtherNote_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
