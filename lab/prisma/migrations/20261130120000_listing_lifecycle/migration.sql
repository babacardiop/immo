-- Listing lifecycle: why / when an ad was archived, last ad-page check, consecutive complete crawls it was missing from.
ALTER TABLE "ListingRaw" ADD COLUMN "removalReason" TEXT;
ALTER TABLE "ListingRaw" ADD COLUMN "lastVerifiedAt" TIMESTAMP(3);
ALTER TABLE "ListingRaw" ADD COLUMN "missedRuns" INTEGER NOT NULL DEFAULT 0;
CREATE INDEX "ListingRaw_sourceId_removedAt_lastSeenAt_idx" ON "ListingRaw"("sourceId", "removedAt", "lastSeenAt");
