/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `password-reset` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "password-reset" ALTER COLUMN "validUntil" SET DEFAULT (timezone('utc'::text, now()) + '10 minutes'::interval);

-- CreateIndex
CREATE UNIQUE INDEX "password-reset_code_key" ON "password-reset"("code");
