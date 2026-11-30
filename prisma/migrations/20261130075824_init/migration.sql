-- CreateEnum
CREATE TYPE "SwipeAction" AS ENUM ('LIKE', 'PASS');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "date_of_birth" DATE NOT NULL,
    "college" VARCHAR(200) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interests" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "interests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_interests" (
    "user_id" INTEGER NOT NULL,
    "interest_id" INTEGER NOT NULL,

    CONSTRAINT "user_interests_pkey" PRIMARY KEY ("user_id","interest_id")
);

-- CreateTable
CREATE TABLE "swipes" (
    "id" SERIAL NOT NULL,
    "swiper_id" INTEGER NOT NULL,
    "target_id" INTEGER NOT NULL,
    "action" "SwipeAction" NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "swipes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profile_impressions" (
    "id" SERIAL NOT NULL,
    "viewer_id" INTEGER NOT NULL,
    "profile_id" INTEGER NOT NULL,
    "viewed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profile_impressions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matches" (
    "id" SERIAL NOT NULL,
    "user_a_id" INTEGER NOT NULL,
    "user_b_id" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unmatched_at" TIMESTAMPTZ(6),

    CONSTRAINT "matches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "interests_name_key" ON "interests"("name");

-- CreateIndex
CREATE INDEX "user_interests_interest_user_idx" ON "user_interests"("interest_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "swipes_swiper_target_key" ON "swipes"("swiper_id", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "impressions_viewer_profile_key" ON "profile_impressions"("viewer_id", "profile_id");

-- CreateIndex
CREATE INDEX "matches_user_b_idx" ON "matches"("user_b_id");

-- CreateIndex
CREATE UNIQUE INDEX "matches_pair_key" ON "matches"("user_a_id", "user_b_id");

-- AddForeignKey
ALTER TABLE "user_interests" ADD CONSTRAINT "user_interests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_interests" ADD CONSTRAINT "user_interests_interest_id_fkey" FOREIGN KEY ("interest_id") REFERENCES "interests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "swipes" ADD CONSTRAINT "swipes_swiper_id_fkey" FOREIGN KEY ("swiper_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "swipes" ADD CONSTRAINT "swipes_target_id_fkey" FOREIGN KEY ("target_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profile_impressions" ADD CONSTRAINT "profile_impressions_viewer_id_fkey" FOREIGN KEY ("viewer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profile_impressions" ADD CONSTRAINT "profile_impressions_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_user_a_id_fkey" FOREIGN KEY ("user_a_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_user_b_id_fkey" FOREIGN KEY ("user_b_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- CHECK constraints
ALTER TABLE swipes
  ADD CONSTRAINT swipes_no_self CHECK (swiper_id <> target_id);
ALTER TABLE profile_impressions
  ADD CONSTRAINT impressions_no_self CHECK (viewer_id <> profile_id);
ALTER TABLE matches
  ADD CONSTRAINT matches_canonical_order CHECK (user_a_id < user_b_id);

-- Partial indexes (Prisma cannot express these)
-- Reverse-like lookup: "who has liked user X?"
CREATE INDEX swipes_incoming_likes_idx
  ON swipes (target_id, swiper_id) WHERE action = 'LIKE';
-- Feed candidate pool: active users inside a latitude/longitude bounding box
CREATE INDEX users_active_location_idx
  ON users (latitude, longitude) WHERE is_active;

-- Match trigger
CREATE OR REPLACE FUNCTION create_match_on_mutual_like() RETURNS trigger AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(
    LEAST(NEW.swiper_id, NEW.target_id),
    GREATEST(NEW.swiper_id, NEW.target_id)
  );
  IF EXISTS (
    SELECT 1 FROM swipes
    WHERE swiper_id = NEW.target_id
      AND target_id = NEW.swiper_id
      AND action = 'LIKE'
  ) THEN
    INSERT INTO matches (user_a_id, user_b_id)
    VALUES (LEAST(NEW.swiper_id, NEW.target_id),
            GREATEST(NEW.swiper_id, NEW.target_id))
    ON CONFLICT (user_a_id, user_b_id) DO NOTHING;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER swipes_create_match
  AFTER INSERT ON swipes
  FOR EACH ROW WHEN (NEW.action = 'LIKE')
  EXECUTE FUNCTION create_match_on_mutual_like();
