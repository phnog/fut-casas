-- CreateTable
CREATE TABLE "players" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "locations" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matchdays" (
    "id" SERIAL NOT NULL,
    "date" DATE NOT NULL,
    "location_id" INTEGER NOT NULL,
    "rating" DECIMAL(3,1),
    "finalized_at" TIMESTAMP(3),

    CONSTRAINT "matchdays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "player_matchday_stats" (
    "id" SERIAL NOT NULL,
    "player_id" INTEGER NOT NULL,
    "matchday_id" INTEGER NOT NULL,
    "goals" INTEGER NOT NULL DEFAULT 0,
    "assists" INTEGER NOT NULL DEFAULT 0,
    "clean_sheets" INTEGER NOT NULL DEFAULT 0,
    "rating" DECIMAL(3,1),
    "is_mvp" BOOLEAN NOT NULL DEFAULT false,
    "is_top_scorer" BOOLEAN NOT NULL DEFAULT false,
    "is_top_assist" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "player_matchday_stats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "matchdays_date_idx" ON "matchdays"("date");

-- CreateIndex
CREATE INDEX "player_matchday_stats_matchday_id_idx" ON "player_matchday_stats"("matchday_id");

-- CreateIndex
CREATE UNIQUE INDEX "player_matchday_stats_player_id_matchday_id_key" ON "player_matchday_stats"("player_id", "matchday_id");

-- AddForeignKey
ALTER TABLE "matchdays" ADD CONSTRAINT "matchdays_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "player_matchday_stats" ADD CONSTRAINT "player_matchday_stats_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "players"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "player_matchday_stats" ADD CONSTRAINT "player_matchday_stats_matchday_id_fkey" FOREIGN KEY ("matchday_id") REFERENCES "matchdays"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
