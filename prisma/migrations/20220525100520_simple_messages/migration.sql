/*
  Warnings:

  - You are about to drop the column `conversationId` on the `Messages` table. All the data in the column will be lost.
  - You are about to drop the column `messageSenderId` on the `Messages` table. All the data in the column will be lost.
  - You are about to drop the `Conversation` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `receiverId` to the `Messages` table without a default value. This is not possible if the table is not empty.
  - Added the required column `senderId` to the `Messages` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Messages" DROP CONSTRAINT "Messages_conversationId_fkey";

-- DropForeignKey
ALTER TABLE "Messages" DROP CONSTRAINT "Messages_messageSenderId_fkey";

-- AlterTable
ALTER TABLE "Messages" DROP COLUMN "conversationId",
DROP COLUMN "messageSenderId",
ADD COLUMN     "receiverId" INTEGER NOT NULL,
ADD COLUMN     "senderId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "password-reset" ALTER COLUMN "validUntil" SET DEFAULT (timezone('utc'::text, now()) + '10 minutes'::interval);

-- DropTable
DROP TABLE "Conversation";
