/*
  Warnings:

  - A unique constraint covering the columns `[janjikuAccNo]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "janjikuAccNo" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_janjikuAccNo_key" ON "User"("janjikuAccNo");
