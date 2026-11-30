import "dotenv/config";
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
];

// 18 active candidate profiles + 1 inactive profile clustered around SF/Bay Area
// so feed pagination (>10 profiles) and distance/age/interest ranking all vary.
const DUMMY_CANDIDATES = [
  { name: "Maya Lin", college: "UC Berkeley", city: "Berkeley, CA", age: 21, lat: 37.7755, lng: -122.418, interests: ["Coffee", "Hiking", "Photography", "Indie Music"] },
  { name: "Liam Patel", college: "Stanford", city: "Palo Alto, CA", age: 22, lat: 37.781, lng: -122.411, interests: ["Coffee", "Hiking", "Tennis"] },
  { name: "Sofia Alvarez", college: "USF", city: "San Francisco, CA", age: 20, lat: 37.7765, lng: -122.451, interests: ["Photography", "Movies", "Coffee"] },
  { name: "Noah Kim", college: "SFSU", city: "San Francisco, CA", age: 23, lat: 37.7219, lng: -122.4782, interests: ["Cooking", "Board Games", "Indie Music"] },
  { name: "Elena Rossi", college: "UC Berkeley", city: "Berkeley, CA", age: 22, lat: 37.8719, lng: -122.2585, interests: ["Coffee", "Reading", "Travel"] },
  { name: "Marcus Vance", college: "Stanford", city: "Palo Alto, CA", age: 24, lat: 37.4275, lng: -122.1697, interests: ["Hiking", "Tennis", "Travel"] },
  { name: "Chloe Nguyen", college: "USF", city: "San Francisco, CA", age: 21, lat: 37.779, lng: -122.432, interests: ["Indie Music", "Movies", "Coffee"] },
  { name: "Ethan Brooks", college: "SCU", city: "Santa Clara, CA", age: 22, lat: 37.3496, lng: -121.939, interests: ["Board Games", "Cooking"] },
  { name: "Aria Sharma", college: "UC Berkeley", city: "Berkeley, CA", age: 20, lat: 37.865, lng: -122.262, interests: ["Coffee", "Hiking", "Photography"] },
  { name: "Lucas Meyer", college: "SJSU", city: "San Jose, CA", age: 25, lat: 37.3352, lng: -121.8811, interests: ["Movies", "Reading"] },
  { name: "Zoe Carter", college: "USF", city: "San Francisco, CA", age: 21, lat: 37.784, lng: -122.409, interests: ["Coffee", "Tennis", "Travel"] },
  { name: "Julian Ortiz", college: "Stanford", city: "Palo Alto, CA", age: 23, lat: 37.432, lng: -122.174, interests: ["Hiking", "Cooking", "Indie Music"] },
  { name: "Hannah Cho", college: "SFSU", city: "San Francisco, CA", age: 19, lat: 37.725, lng: -122.475, interests: ["Photography", "Reading"] },
  { name: "Owen Gallagher", college: "UC Berkeley", city: "Berkeley, CA", age: 24, lat: 37.87, lng: -122.255, interests: ["Board Games", "Movies"] },
  { name: "Nadia Hassan", college: "USF", city: "San Francisco, CA", age: 22, lat: 37.774, lng: -122.421, interests: ["Coffee", "Travel"] },
  { name: "Caleb Wright", college: "SFSU", city: "San Francisco, CA", age: 26, lat: 37.73, lng: -122.48, interests: ["Cooking"] },
  { name: "Priya Nair", college: "Stanford", city: "Palo Alto, CA", age: 21, lat: 37.425, lng: -122.165, interests: [] },
  { name: "Devon Reed", college: "SJSU", city: "San Jose, CA", age: 23, lat: 37.338, lng: -121.885, interests: ["Tennis"] },
  { name: "Inactive Sam", college: "USF", city: "San Francisco, CA", age: 22, lat: 37.775, lng: -122.419, interests: ["Coffee"], isActive: false },
];

// 3 dedicated clean test users kept aside for manual / script testing.
const TEST_USERS = [
  { name: "Test User A", college: "Stanford", city: "Palo Alto, CA", age: 22, lat: 37.7749, lng: -122.4194, interests: ["Coffee", "Hiking", "Indie Music"] },
  { name: "Test User B", college: "UC Berkeley", city: "Berkeley, CA", age: 21, lat: 37.7760, lng: -122.4200, interests: ["Coffee", "Photography", "Movies"] },
  { name: "Test User C", college: "USF", city: "San Francisco, CA", age: 23, lat: 37.7800, lng: -122.4150, interests: ["Cooking", "Board Games", "Travel"] },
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

  const createWithInterests = async (u: {
    name: string;
    college: string;
    city?: string;
    age: number;
    lat: number;
    lng: number;
    interests: string[];
    isActive?: boolean;
  }) => {
    const interestIds = u.interests
      .map((name) => interestMap.get(name))
      .filter((id): id is number => id !== undefined);

    return prisma.user.create({
      data: {
        name: u.name,
        college: u.college,
        city: u.city ?? null,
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
  };

  // Create the 3 dedicated test users first so they get predictable low IDs on a fresh DB.
  const createdTestUsers = [];
  for (const u of TEST_USERS) {
    createdTestUsers.push(await createWithInterests(u));
  }

  let candidateCount = 0;
  for (const u of DUMMY_CANDIDATES) {
    await createWithInterests(u);
    candidateCount++;
  }

  console.log(`Seeded ${INTEREST_NAMES.length} interests, ${candidateCount} dummy candidates, and 3 dedicated test users:`);
  for (const u of createdTestUsers) {
    console.log(`  id=${u.id}  name="${u.name}"  college="${u.college}"`);
  }
  console.log(`\nRun smoke test with: USER_ID=${createdTestUsers[0].id} ./scripts/api-smoke.sh`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
