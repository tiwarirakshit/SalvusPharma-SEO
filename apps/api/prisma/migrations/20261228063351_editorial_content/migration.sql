-- AlterTable
ALTER TABLE "Molecule" ADD COLUMN     "monograph" JSONB;

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "lang" TEXT NOT NULL DEFAULT 'en',
ADD COLUMN     "sources" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "topic" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "translationOf" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE INDEX "Post_topic_status_idx" ON "Post"("topic", "status");
