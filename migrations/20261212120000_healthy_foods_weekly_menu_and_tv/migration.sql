-- Healthy Foods: Saturday menus (ordering Mon–Fri), orders linked to their week, and Healthy Foods TV episodes.

-- AlterTable
ALTER TABLE "RestaurantOrder" ADD COLUMN     "weeklyMenu" TEXT;

-- CreateTable
CREATE TABLE "WeeklyMenu" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "cookDate" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "note" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "WeeklyMenu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CookEpisode" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "season" INTEGER NOT NULL DEFAULT 1,
    "episodeNumber" INTEGER NOT NULL DEFAULT 1,
    "summary" TEXT NOT NULL DEFAULT '',
    "steps" TEXT NOT NULL DEFAULT '',
    "ingredients" TEXT NOT NULL DEFAULT '',
    "videoPath" TEXT NOT NULL DEFAULT '',
    "videoUrl" TEXT NOT NULL DEFAULT '',
    "thumbnailPath" TEXT NOT NULL DEFAULT '',
    "durationSeconds" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMP(3),
    "weeklyMenu" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "CookEpisode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_WeeklyMenu_menuItems" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

CONSTRAINT "_WeeklyMenu_menuItems_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_CookEpisode_menuItems" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

CONSTRAINT "_CookEpisode_menuItems_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyMenu_cookDate_key" ON "WeeklyMenu"("cookDate");

-- CreateIndex
CREATE INDEX "CookEpisode_weeklyMenu_idx" ON "CookEpisode"("weeklyMenu");

-- CreateIndex
CREATE INDEX "_WeeklyMenu_menuItems_B_index" ON "_WeeklyMenu_menuItems"("B");

-- CreateIndex
CREATE INDEX "_CookEpisode_menuItems_B_index" ON "_CookEpisode_menuItems"("B");

-- CreateIndex
CREATE INDEX "RestaurantOrder_weeklyMenu_idx" ON "RestaurantOrder"("weeklyMenu");

-- AddForeignKey
ALTER TABLE "RestaurantOrder" ADD CONSTRAINT "RestaurantOrder_weeklyMenu_fkey" FOREIGN KEY ("weeklyMenu") REFERENCES "WeeklyMenu"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CookEpisode" ADD CONSTRAINT "CookEpisode_weeklyMenu_fkey" FOREIGN KEY ("weeklyMenu") REFERENCES "WeeklyMenu"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WeeklyMenu_menuItems" ADD CONSTRAINT "_WeeklyMenu_menuItems_A_fkey" FOREIGN KEY ("A") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WeeklyMenu_menuItems" ADD CONSTRAINT "_WeeklyMenu_menuItems_B_fkey" FOREIGN KEY ("B") REFERENCES "WeeklyMenu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CookEpisode_menuItems" ADD CONSTRAINT "_CookEpisode_menuItems_A_fkey" FOREIGN KEY ("A") REFERENCES "CookEpisode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CookEpisode_menuItems" ADD CONSTRAINT "_CookEpisode_menuItems_B_fkey" FOREIGN KEY ("B") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
