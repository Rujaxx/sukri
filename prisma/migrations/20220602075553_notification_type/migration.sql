-- CreateEnum
CREATE TYPE "Type" AS ENUM ('loan', 'general');

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "isSuccess" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "type" "Type" NOT NULL DEFAULT E'general';

-- AlterTable
ALTER TABLE "password-reset" ALTER COLUMN "validUntil" SET DEFAULT (timezone('utc'::text, now()) + '10 minutes'::interval);
