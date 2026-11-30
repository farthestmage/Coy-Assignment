import "dotenv/config";
import { prisma } from "../src/backend/db/client";

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  const val = process.argv[idx + 1];
  if (!val || val.startsWith("--")) return undefined;
  return val;
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

function printUsage() {
  console.log(`Usage: npx tsx scripts/create-user.ts [options]

Options:
  --name <string>        Display name (default: "Custom User <HHMMSS>")
  --college <string>     College name (default: "Stanford")
  --city <string>        City/location label (e.g. "Delhi, India")
  --age <number>         Age in whole years (default: 22)
  --dob <YYYY-MM-DD>     Date of birth (overrides --age)
  --lat <number>         Latitude (default: 37.7749)
  --lng <number>         Longitude (default: -122.4194)
  --interests <a,b,c>    Comma-separated interests (default: "Coffee,Hiking,Indie Music")
  --inactive             Create user with isActive = false
  --json                 Print JSON only (e.g. {"userId": 42})
  --help                 Show this help message`);
}

function parseDob(): Date {
  const dobStr = getArg("--dob");
  if (dobStr) {
    const parsed = new Date(`${dobStr}T00:00:00.000Z`);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error(`Invalid --dob "${dobStr}". Expected YYYY-MM-DD.`);
    }
    return parsed;
  }

  const ageStr = getArg("--age") ?? "22";
  const age = Number(ageStr);
  if (!Number.isInteger(age) || age < 18 || age > 100) {
    throw new Error(`Invalid --age "${ageStr}". Expected an integer between 18 and 100.`);
  }
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear() - age, now.getUTCMonth(), now.getUTCDate()));
}

async function main() {
  if (hasFlag("--help") || hasFlag("-h")) {
    printUsage();
    return;
  }

  const nowTag = new Date().toISOString().slice(11, 19).replace(/:/g, "");
  const name = getArg("--name") ?? `Custom User ${nowTag}`;
  const college = getArg("--college") ?? "Stanford";
  const city = getArg("--city") ?? null;
  const latitude = Number(getArg("--lat") ?? "37.7749");
  const longitude = Number(getArg("--lng") ?? "-122.4194");
  const isActive = !hasFlag("--inactive");
  const jsonOnly = hasFlag("--json");
  const dateOfBirth = parseDob();

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    throw new Error("Invalid --lat or --lng number.");
  }

  const rawInterests = getArg("--interests") ?? "Coffee,Hiking,Indie Music";
  const interestNames = [
    ...new Set(
      rawInterests
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ];

  // Upsert any requested interests so both existing and new interest names work.
  const interestIds: number[] = [];
  for (const interestName of interestNames) {
    const interest = await prisma.interest.upsert({
      where: { name: interestName },
      update: {},
      create: { name: interestName },
    });
    interestIds.push(interest.id);
  }

  const user = await prisma.user.create({
    data: {
      name,
      college,
      city,
      latitude,
      longitude,
      dateOfBirth,
      isActive,
      interests: {
        create: interestIds.map((interestId) => ({ interestId })),
      },
    },
    select: {
      id: true,
      name: true,
      college: true,
      city: true,
      dateOfBirth: true,
      latitude: true,
      longitude: true,
      isActive: true,
    },
  });

  if (jsonOnly) {
    console.log(JSON.stringify({ userId: user.id }));
    return;
  }

  console.log("Created custom user:");
  console.log(`  userId:    ${user.id}`);
  console.log(`  name:      ${user.name}`);
  console.log(`  college:   ${user.college}`);
  console.log(`  dob:       ${user.dateOfBirth.toISOString().slice(0, 10)}`);
  console.log(`  location:  (${user.latitude}, ${user.longitude})`);
  console.log(`  isActive:  ${user.isActive}`);
  console.log(`  interests: ${interestNames.join(", ") || "(none)"}`);
  console.log(`\nTest with:`);
  console.log(`  curl "http://localhost:3000/api/feed?userId=${user.id}"`);
  console.log(`  USER_ID=${user.id} ./scripts/api-smoke.sh`);
}

main()
  .catch((err) => {
    console.error("Failed to create user:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
