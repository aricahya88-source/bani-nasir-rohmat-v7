-- Revisi: akun login otomatis untuk anggota, data asal keturunan, dan relasi user-person.
ALTER TABLE "Person"
  ADD COLUMN "isBaniDescendant" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "externalFatherName" TEXT,
  ADD COLUMN "externalMotherName" TEXT;

ALTER TABLE "User"
  ADD COLUMN "username" TEXT,
  ADD COLUMN "personId" TEXT;

CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_personId_key" ON "User"("personId");

ALTER TABLE "User"
  ADD CONSTRAINT "User_personId_fkey"
  FOREIGN KEY ("personId") REFERENCES "Person"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
