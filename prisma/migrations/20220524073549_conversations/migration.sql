-- AlterTable
ALTER TABLE "password-reset" ALTER COLUMN "validUntil" SET DEFAULT (timezone('utc'::text, now()) + '10 minutes'::interval);

-- CreateTable
CREATE TABLE "Conversation" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "members" INTEGER[],

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);
