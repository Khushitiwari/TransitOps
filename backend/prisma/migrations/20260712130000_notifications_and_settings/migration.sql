-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_STATUS';
ALTER TYPE "NotificationType" ADD VALUE 'MAINTENANCE';
ALTER TYPE "NotificationType" ADD VALUE 'SYSTEM';

-- CreateEnum
CREATE TYPE "DistanceUnit" AS ENUM ('KILOMETERS', 'MILES');
CREATE TYPE "CurrencyCode" AS ENUM ('INR', 'USD', 'EUR', 'GBP');

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "roleTarget" "UserRole",
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "relatedEntityId" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrgSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "depotName" TEXT NOT NULL DEFAULT 'Main Depot',
    "currency" "CurrencyCode" NOT NULL DEFAULT 'INR',
    "distanceUnit" "DistanceUnit" NOT NULL DEFAULT 'KILOMETERS',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrgSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notification_userId_isRead_createdAt_idx" ON "Notification"("userId", "isRead", "createdAt");
CREATE INDEX "Notification_roleTarget_isRead_createdAt_idx" ON "Notification"("roleTarget", "isRead", "createdAt");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
