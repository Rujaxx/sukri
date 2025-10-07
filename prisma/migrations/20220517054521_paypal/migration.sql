-- CreateTable
CREATE TABLE "PaypalAcc" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "email" TEXT NOT NULL,
    "payer_id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "PaypalAcc_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PaypalAcc_email_key" ON "PaypalAcc"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PaypalAcc_payer_id_key" ON "PaypalAcc"("payer_id");

-- CreateIndex
CREATE UNIQUE INDEX "PaypalAcc_userId_key" ON "PaypalAcc"("userId");

-- AddForeignKey
ALTER TABLE "PaypalAcc" ADD CONSTRAINT "PaypalAcc_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
