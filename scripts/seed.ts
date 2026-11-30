import "dotenv/config";
import { SwipeAction } from "@prisma/client";
import { prisma } from "../src/backend/db/client";

const INTEREST_NAMES = [
  "Coffee",
  "Hiking",
  "Photography",
  "Indie Music",
  "Cooking",
  "Board Games",
  "Tennis",
  "Movies",
  "Reading",
  "Travel",
  "Yoga",
  "Bouldering",
];

type SeedProfile = {
  name: string;
  college: string;
  city: string;
  age: number;
  lat: number;
  lng: number;
  interests: string[];
  isActive?: boolean;
};

// 3 dedicated clean test users created first so they receive predictable IDs (1, 2, 3) on a fresh DB.
// Note: the frontend defaults to userId=3 (Test User C) when ?userId= is omitted,
// and scripts/api-smoke.sh defaults to USER_ID=1 (Test User A).
const TEST_USERS: SeedProfile[] = [
  { name: "Test User A", college: "Stanford", city: "Palo Alto, CA", age: 22, lat: 37.7749, lng: -122.4194, interests: ["Coffee", "Hiking", "Indie Music"] },
  { name: "Test User B", college: "UC Berkeley", city: "Berkeley, CA", age: 21, lat: 37.7760, lng: -122.4200, interests: ["Coffee", "Photography", "Movies"] },
  { name: "Test User C", college: "USF", city: "San Francisco, CA", age: 23, lat: 37.7800, lng: -122.4150, interests: ["Cooking", "Board Games", "Travel"] },
];

// 30 active candidate profiles + 1 inactive profile clustered around the Bay Area
// so feed pagination (3 pages of 10) and distance/age/interest ranking all vary.
const DUMMY_CANDIDATES: SeedProfile[] = [
  { name: "Maya Lin", college: "UC Berkeley", city: "Berkeley, CA", age: 21, lat: 37.7755, lng: -122.4180, interests: ["Coffee", "Hiking", "Photography", "Indie Music"] },
  { name: "Liam Patel", college: "Stanford", city: "Palo Alto, CA", age: 22, lat: 37.7810, lng: -122.4110, interests: ["Coffee", "Hiking", "Tennis"] },
  { name: "Sofia Alvarez", college: "USF", city: "San Francisco, CA", age: 20, lat: 37.7765, lng: -122.4510, interests: ["Photography", "Movies", "Coffee"] },
  { name: "Noah Kim", college: "SFSU", city: "San Francisco, CA", age: 23, lat: 37.7219, lng: -122.4782, interests: ["Cooking", "Board Games", "Indie Music"] },
  { name: "Elena Rossi", college: "UC Berkeley", city: "Berkeley, CA", age: 22, lat: 37.8719, lng: -122.2585, interests: ["Coffee", "Reading", "Travel"] },
  { name: "Marcus Vance", college: "Stanford", city: "Palo Alto, CA", age: 24, lat: 37.4275, lng: -122.1697, interests: ["Hiking", "Tennis", "Travel"] },
  { name: "Chloe Nguyen", college: "USF", city: "San Francisco, CA", age: 21, lat: 37.7790, lng: -122.4320, interests: ["Indie Music", "Movies", "Coffee"] },
  { name: "Ethan Brooks", college: "SCU", city: "Santa Clara, CA", age: 23, lat: 37.7785, lng: -122.4165, interests: ["Board Games", "Cooking", "Travel"] },
  { name: "Aria Sharma", college: "UC Berkeley", city: "Berkeley, CA", age: 20, lat: 37.8650, lng: -122.2620, interests: ["Coffee", "Hiking", "Photography"] },
  { name: "Lucas Meyer", college: "SJSU", city: "San Jose, CA", age: 25, lat: 37.3352, lng: -121.8811, interests: ["Movies", "Reading"] },
  { name: "Zoe Carter", college: "USF", city: "San Francisco, CA", age: 21, lat: 37.7840, lng: -122.4090, interests: ["Coffee", "Tennis", "Travel"] },
  { name: "Julian Ortiz", college: "Stanford", city: "Palo Alto, CA", age: 23, lat: 37.4320, lng: -122.1740, interests: ["Hiking", "Cooking", "Indie Music"] },
  { name: "Hannah Cho", college: "SFSU", city: "San Francisco, CA", age: 19, lat: 37.7250, lng: -122.4750, interests: ["Photography", "Reading"] },
  { name: "Owen Gallagher", college: "UC Berkeley", city: "Berkeley, CA", age: 24, lat: 37.8700, lng: -122.2550, interests: ["Board Games", "Movies"] },
  { name: "Nadia Hassan", college: "USF", city: "San Francisco, CA", age: 22, lat: 37.7740, lng: -122.4210, interests: ["Coffee", "Travel"] },
  { name: "Caleb Wright", college: "SFSU", city: "San Francisco, CA", age: 26, lat: 37.7300, lng: -122.4800, interests: ["Cooking"] },
  { name: "Priya Nair", college: "Stanford", city: "Palo Alto, CA", age: 21, lat: 37.4250, lng: -122.1650, interests: [] },
  { name: "Devon Reed", college: "SJSU", city: "San Jose, CA", age: 23, lat: 37.3380, lng: -121.8850, interests: ["Tennis"] },
  { name: "Clara Bennett", college: "USF", city: "San Francisco, CA", age: 23, lat: 37.7815, lng: -122.4140, interests: ["Cooking", "Board Games", "Travel"] },
  { name: "Mateo Silva", college: "UC Berkeley", city: "Berkeley, CA", age: 22, lat: 37.8680, lng: -122.2600, interests: ["Bouldering", "Coffee", "Hiking"] },
  { name: "Sienna Park", college: "CCA", city: "San Francisco, CA", age: 21, lat: 37.7668, lng: -122.3995, interests: ["Photography", "Yoga", "Indie Music"] },
  { name: "Kai Nakamura", college: "Stanford", city: "Palo Alto, CA", age: 24, lat: 37.4290, lng: -122.1710, interests: ["Board Games", "Cooking", "Movies"] },
  { name: "Amara Okafor", college: "UCSF", city: "San Francisco, CA", age: 25, lat: 37.7631, lng: -122.4586, interests: ["Yoga", "Reading", "Travel"] },
  { name: "Finn Murphy", college: "USF", city: "San Francisco, CA", age: 22, lat: 37.7772, lng: -122.4465, interests: ["Bouldering", "Tennis", "Coffee"] },
  { name: "Leila Mansour", college: "UC Berkeley", city: "Oakland, CA", age: 23, lat: 37.8044, lng: -122.2712, interests: ["Cooking", "Travel", "Photography"] },
  { name: "Theo Laurent", college: "SCU", city: "Santa Clara, CA", age: 24, lat: 37.3505, lng: -121.9365, interests: ["Movies", "Indie Music", "Board Games"] },
  { name: "Mila Kowalski", college: "SFSU", city: "Daly City, CA", age: 20, lat: 37.6879, lng: -122.4702, interests: ["Yoga", "Hiking", "Coffee"] },
  { name: "Rohan Desai", college: "SJSU", city: "San Jose, CA", age: 22, lat: 37.3395, lng: -121.8832, interests: ["Bouldering", "Board Games", "Tennis"] },
  { name: "Tessa Morales", college: "SMC", city: "Moraga, CA", age: 21, lat: 37.8408, lng: -122.1086, interests: ["Reading", "Cooking", "Travel"] },
  { name: "Gideon Park", college: "UC Berkeley", city: "Berkeley, CA", age: 25, lat: 37.8732, lng: -122.2564, interests: ["Photography", "Bouldering"] },
  // 1 inactive profile kept to verify active-only filtering in the feed and swipe endpoints.
  { name: "Inactive Sam", college: "USF", city: "San Francisco, CA", age: 22, lat: 37.7750, lng: -122.4190, interests: ["Coffee"], isActive: false },
];

// Pre-seeded mutual matches (both sides LIKE -> Postgres trigger automatically creates `matches` rows).
// Test User A (id=1) is intentionally excluded from pre-seeded swipes so `scripts/api-smoke.sh` stays deterministic.
const MUTUAL_MATCH_PAIRS: Array<[string, string]> = [
  ["Test User C", "Maya Lin"],
  ["Test User C", "Noah Kim"],
  ["Test User B", "Elena Rossi"],
  ["Liam Patel", "Chloe Nguyen"],
  ["Aria Sharma", "Julian Ortiz"],
];

// Pre-seeded one-way swipes so testers immediately see "It's a match!" when swiping right on top candidates.
const ONE_WAY_SWIPES: Array<{ from: string; to: string; action: SwipeAction }> = [
  // Incoming LIKEs waiting for Test User C (default UI userId=3)
  { from: "Ethan Brooks", to: "Test User C", action: SwipeAction.LIKE },
  { from: "Clara Bennett", to: "Test User C", action: SwipeAction.LIKE },
  { from: "Leila Mansour", to: "Test User C", action: SwipeAction.LIKE },
  { from: "Kai Nakamura", to: "Test User C", action: SwipeAction.LIKE },
  // Incoming LIKEs waiting for Test User B (userId=2)
  { from: "Sofia Alvarez", to: "Test User B", action: SwipeAction.LIKE },
  { from: "Sienna Park", to: "Test User B", action: SwipeAction.LIKE },
  // A couple of outgoing PASSes so the swipes table also exercises PASS records
  { from: "Test User C", to: "Caleb Wright", action: SwipeAction.PASS },
  { from: "Test User B", to: "Marcus Vance", action: SwipeAction.PASS },
];

function dobFromAge(age: number): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear() - age, now.getUTCMonth(), now.getUTCDate()));
}

async function main() {
  const reset = process.argv.includes("--reset");

  if (reset) {
    console.log("Resetting database tables...");
    await prisma.$executeRawUnsafe(
      "TRUNCATE TABLE matches, profile_impressions, swipes, user_interests, interests, users RESTART IDENTITY CASCADE"
    );
  } else {
    const existingCount = await prisma.user.count();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} users. Pass --reset to wipe and re-seed.`);
      const testUsers = await prisma.user.findMany({
        where: { name: { in: TEST_USERS.map((u) => u.name) } },
        orderBy: { id: "asc" },
        select: { id: true, name: true, college: true },
      });
      if (testUsers.length > 0) {
        console.log("Existing test users:", testUsers);
      }
      return;
    }
  }

  // Upsert interests and build name -> id map.
  const interestMap = new Map<string, number>();
  for (const name of INTEREST_NAMES) {
    const row = await prisma.interest.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    interestMap.set(name, row.id);
  }

  const userIdByName = new Map<string, number>();

  const createWithInterests = async (u: SeedProfile) => {
    const interestIds = u.interests
      .map((name) => interestMap.get(name))
      .filter((id): id is number => id !== undefined);

    const created = await prisma.user.create({
      data: {
        name: u.name,
        college: u.college,
        city: u.city,
        latitude: u.lat,
        longitude: u.lng,
        dateOfBirth: dobFromAge(u.age),
        isActive: u.isActive ?? true,
        interests: {
          create: interestIds.map((interestId) => ({ interestId })),
        },
      },
      select: { id: true, name: true, college: true, isActive: true },
    });

    userIdByName.set(created.name, created.id);
    return created;
  };

  // Create the 3 dedicated test users first so they get IDs 1, 2, 3 on a fresh DB.
  const createdTestUsers = [];
  for (const u of TEST_USERS) {
    createdTestUsers.push(await createWithInterests(u));
  }

  let activeCandidateCount = 0;
  let inactiveCandidateCount = 0;
  for (const u of DUMMY_CANDIDATES) {
    const created = await createWithInterests(u);
    if (created.isActive) activeCandidateCount++;
    else inactiveCandidateCount++;
  }

  const recordSeedSwipe = async (fromName: string, toName: string, action: SwipeAction) => {
    const swiperId = userIdByName.get(fromName);
    const targetId = userIdByName.get(toName);
    if (!swiperId || !targetId) {
      throw new Error(`Unknown seeded user in swipe pair: ${fromName} -> ${toName}`);
    }

    await prisma.impression.createMany({
      data: [{ viewerId: swiperId, profileId: targetId }],
      skipDuplicates: true,
    });
    await prisma.swipe.create({
      data: { swiperId, targetId, action },
    });
  };

  // Seed mutual likes; the Postgres `swipes_create_match` trigger creates `matches` rows automatically.
  for (const [userA, userB] of MUTUAL_MATCH_PAIRS) {
    await recordSeedSwipe(userA, userB, SwipeAction.LIKE);
    await recordSeedSwipe(userB, userA, SwipeAction.LIKE);
  }

  // Seed one-way likes and passes.
  for (const s of ONE_WAY_SWIPES) {
    await recordSeedSwipe(s.from, s.to, s.action);
  }

  const matchCount = await prisma.match.count();
  const swipeCount = await prisma.swipe.count();

  console.log(
    `Seeded ${INTEREST_NAMES.length} interests, ${activeCandidateCount} active candidates (+${inactiveCandidateCount} inactive), and ${createdTestUsers.length} test users.`
  );
  console.log(`Seeded ${swipeCount} swipes -> ${matchCount} mutual matches created by DB trigger.`);
  console.log("\nTest users:");
  for (const u of createdTestUsers) {
    console.log(`  id=${u.id}  name="${u.name}"  college="${u.college}"`);
  }
  console.log("\nPre-seeded match & like highlights:");
  console.log(`  - Test User C (id=${createdTestUsers[2].id}, default UI user): 2 active matches (Maya Lin, Noah Kim) + 4 incoming LIKEs (Ethan Brooks, Clara Bennett, Leila Mansour, Kai Nakamura)`);
  console.log(`  - Test User B (id=${createdTestUsers[1].id}): 1 active match (Elena Rossi) + 2 incoming LIKEs (Sofia Alvarez, Sienna Park)`);
  console.log(`  - Candidate pairs matched: Liam Patel <-> Chloe Nguyen, Aria Sharma <-> Julian Ortiz`);
  console.log(`\nRun smoke test with: USER_ID=${createdTestUsers[0].id} ./scripts/api-smoke.sh`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
