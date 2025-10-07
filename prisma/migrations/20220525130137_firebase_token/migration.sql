-- AlterTable
ALTER TABLE "password-reset" ALTER COLUMN "validUntil" SET DEFAULT (timezone('utc'::text, now()) + '10 minutes'::interval);

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "firebaseToken" TEXT;
