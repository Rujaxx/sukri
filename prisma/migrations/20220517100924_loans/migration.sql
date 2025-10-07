-- CreateEnum
CREATE TYPE "LoanStatus" AS ENUM ('inActive', 'Active', 'Complete');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "documentVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "verificationComplete" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "Loan" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lenderId" INTEGER NOT NULL,
    "borrowerId" INTEGER NOT NULL,
    "amount" TEXT NOT NULL,
    "interest" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "dateFrom" TIMESTAMP(3) NOT NULL,
    "dateTo" TIMESTAMP(3) NOT NULL,
    "eSign" TEXT NOT NULL,
    "monthlyPayment" TEXT NOT NULL,
    "interestPaid" TEXT NOT NULL,
    "accepted" BOOLEAN NOT NULL DEFAULT false,
    "status" "LoanStatus" NOT NULL DEFAULT E'inActive',

    CONSTRAINT "Loan_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Loan" ADD CONSTRAINT "Loan_lenderId_fkey" FOREIGN KEY ("lenderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Loan" ADD CONSTRAINT "Loan_borrowerId_fkey" FOREIGN KEY ("borrowerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
