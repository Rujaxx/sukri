-- AlterTable
ALTER TABLE "User" ADD COLUMN     "chargesEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "stirpeAccountId" TEXT;
