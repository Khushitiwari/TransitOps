/**
 * One-off backfill for trips created before geocoding was added.
 * Usage: node scripts/backfill-trip-coords.js
 */
import 'dotenv/config';
import prisma from '../src/config/db.js';
import { ensureTripCoordinates, tripNeedsGeocoding } from '../src/utils/geocode.js';

async function main() {
  const trips = await prisma.trip.findMany();
  const missing = trips.filter(tripNeedsGeocoding);
  console.log(`Backfilling ${missing.length} of ${trips.length} trips…`);

  for (const trip of missing) {
    await ensureTripCoordinates(trip);
    console.log(`  ✓ ${trip.source} → ${trip.destination}`);
  }

  console.log('Done.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
