-- CreateEnum
CREATE TYPE "public"."TokenType" AS ENUM ('access', 'refresh', 'invite', 'verify', 'reset', 'api_key');

-- CreateEnum
CREATE TYPE "public"."UserType" AS ENUM ('user', 'guest');

-- CreateEnum
CREATE TYPE "public"."ModuleType" AS ENUM ('contract', 'payment', 'member');

-- CreateEnum
CREATE TYPE "public"."LogModuleType" AS ENUM ('authentication', 'data_management', 'system', 'notification', 'payment', 'contract', 'member', 'subscription', 'user_management');

-- CreateTable
CREATE TABLE "public"."tokens" (
    "id" BIGSERIAL NOT NULL,
    "userId" BIGINT,
    "userType" "public"."UserType" NOT NULL,
    "tokenType" "public"."TokenType" NOT NULL,
    "moduleType" "public"."ModuleType",
    "token" TEXT NOT NULL,
    "companyId" BIGINT,
    "jti" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."device_history" (
    "id" BIGSERIAL NOT NULL,
    "userId" BIGINT,
    "companyId" BIGINT,
    "isEnterprise" BOOLEAN NOT NULL DEFAULT false,
    "deviceType" TEXT,
    "os" TEXT,
    "browser" TEXT,
    "browserAgent" TEXT,
    "ipAddress" TEXT,
    "city" TEXT,
    "region" TEXT,
    "country" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isNewDevice" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT,
    "loggedInAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "loggedOutAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "device_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."event_logs" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "userId" BIGINT NOT NULL,
    "companyId" BIGINT,
    "isEnterprise" BOOLEAN NOT NULL DEFAULT false,
    "moduleType" "public"."LogModuleType" NOT NULL,
    "moduleId" BIGINT,
    "deviceId" BIGINT NOT NULL,
    "eventType" TEXT,
    "category" TEXT,
    "severity" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT,
    "oldValue" JSONB,
    "newValue" JSONB,
    "action" TEXT NOT NULL,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "event_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tokens_jti_key" ON "public"."tokens"("jti");

-- CreateIndex
CREATE INDEX "tokens_userId_userType_idx" ON "public"."tokens"("userId", "userType");

-- CreateIndex
CREATE INDEX "tokens_tokenType_idx" ON "public"."tokens"("tokenType");

-- CreateIndex
CREATE INDEX "tokens_jti_idx" ON "public"."tokens"("jti");

-- CreateIndex
CREATE INDEX "device_history_userId_idx" ON "public"."device_history"("userId");

-- CreateIndex
CREATE INDEX "device_history_companyId_idx" ON "public"."device_history"("companyId");

-- CreateIndex
CREATE INDEX "device_history_ipAddress_idx" ON "public"."device_history"("ipAddress");

-- CreateIndex
CREATE UNIQUE INDEX "device_history_userId_ipAddress_browserAgent_isEnterprise_key" ON "public"."device_history"("userId", "ipAddress", "browserAgent", "isEnterprise");

-- CreateIndex
CREATE INDEX "event_logs_deviceId_idx" ON "public"."event_logs"("deviceId");

-- CreateIndex
CREATE INDEX "event_logs_name_idx" ON "public"."event_logs"("name");

-- CreateIndex
CREATE INDEX "event_logs_userId_idx" ON "public"."event_logs"("userId");

-- AddForeignKey
ALTER TABLE "public"."event_logs" ADD CONSTRAINT "event_logs_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "public"."device_history"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
