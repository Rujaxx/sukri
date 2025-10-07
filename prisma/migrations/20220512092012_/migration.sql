/*
  Warnings:

  - You are about to drop the column `chargesEnabled` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `stirpeAccountId` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "chargesEnabled",
DROP COLUMN "stirpeAccountId";
