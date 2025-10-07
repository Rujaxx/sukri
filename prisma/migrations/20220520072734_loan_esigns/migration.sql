/*
  Warnings:

  - You are about to drop the column `eSign` on the `Loan` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Loan" DROP COLUMN "eSign",
ADD COLUMN     "borrowerEsign" TEXT,
ADD COLUMN     "lenderEsign" TEXT;
