-- AlterTable
ALTER TABLE "City" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "intro" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "District" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "metaDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "metaTitle" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Division" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "faq" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "metaDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "metaTitle" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "DosageForm" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "description" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "faq" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "metaDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "metaTitle" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Molecule" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "metaDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "metaTitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "therapeuticCategoryId" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "faq" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "strength" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "therapeuticCategoryId" TEXT;

-- AlterTable
ALTER TABLE "State" ADD COLUMN     "abbr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "faq" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "metaDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "metaTitle" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "TherapeuticCategory" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "metaTitle" TEXT NOT NULL DEFAULT '',
    "metaDescription" TEXT NOT NULL DEFAULT '',
    "faq" JSONB NOT NULL DEFAULT '[]',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TherapeuticCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TherapeuticCategory_slug_key" ON "TherapeuticCategory"("slug");

-- CreateIndex
CREATE INDEX "Molecule_therapeuticCategoryId_idx" ON "Molecule"("therapeuticCategoryId");

-- CreateIndex
CREATE INDEX "Product_therapeuticCategoryId_idx" ON "Product"("therapeuticCategoryId");

-- CreateIndex
CREATE INDEX "Product_featured_idx" ON "Product"("featured");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_therapeuticCategoryId_fkey" FOREIGN KEY ("therapeuticCategoryId") REFERENCES "TherapeuticCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Molecule" ADD CONSTRAINT "Molecule_therapeuticCategoryId_fkey" FOREIGN KEY ("therapeuticCategoryId") REFERENCES "TherapeuticCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
