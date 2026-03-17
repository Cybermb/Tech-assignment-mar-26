-- CreateTable
CREATE TABLE "Workshop" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "price_cents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'NOK',
    "limit" INTEGER NOT NULL DEFAULT 30
);

-- CreateTable
CREATE TABLE "Participant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "mobile_country_code" TEXT NOT NULL,
    "company" TEXT,
    "allergy_notice" TEXT
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amount_cents" INTEGER NOT NULL,
    "refunded_amount_cents" INTEGER NOT NULL DEFAULT 0,
    "participant_id" TEXT NOT NULL,
    CONSTRAINT "Payment_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "Participant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Waitlist" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "workshop_id" TEXT NOT NULL,
    "participant_id" TEXT NOT NULL,
    CONSTRAINT "Waitlist_workshop_id_fkey" FOREIGN KEY ("workshop_id") REFERENCES "Workshop" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Waitlist_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "Participant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "_ParticipantToWorkshop" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_ParticipantToWorkshop_A_fkey" FOREIGN KEY ("A") REFERENCES "Participant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "_ParticipantToWorkshop_B_fkey" FOREIGN KEY ("B") REFERENCES "Workshop" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "_PaymentToWorkshop" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_PaymentToWorkshop_A_fkey" FOREIGN KEY ("A") REFERENCES "Payment" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "_PaymentToWorkshop_B_fkey" FOREIGN KEY ("B") REFERENCES "Workshop" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Participant_email_key" ON "Participant"("email");

-- CreateIndex
CREATE UNIQUE INDEX "_ParticipantToWorkshop_AB_unique" ON "_ParticipantToWorkshop"("A", "B");

-- CreateIndex
CREATE INDEX "_ParticipantToWorkshop_B_index" ON "_ParticipantToWorkshop"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_PaymentToWorkshop_AB_unique" ON "_PaymentToWorkshop"("A", "B");

-- CreateIndex
CREATE INDEX "_PaymentToWorkshop_B_index" ON "_PaymentToWorkshop"("B");
