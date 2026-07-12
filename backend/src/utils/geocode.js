import prisma from '../config/db.js';

const USER_AGENT = 'TransitOps/1.0 (fleet-management; contact: fleet@transitops.com)';
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const MIN_INTERVAL_MS = 1100;

/** Fallback coords for common Indian cities (seed + offline resilience). */
const INDIA_CITY_COORDS = {
  mumbai: { lat: 19.076, lng: 72.8777 },
  pune: { lat: 18.5204, lng: 73.8567 },
  delhi: { lat: 28.6139, lng: 77.209 },
  'new delhi': { lat: 28.6139, lng: 77.209 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  surat: { lat: 21.1702, lng: 72.8311 },
  lucknow: { lat: 26.8467, lng: 80.9462 },
};

let lastRequestAt = 0;
let queue = Promise.resolve();

const normalizeAddress = (address) => address.trim().toLowerCase();

const lookupStaticCity = (address) => {
  const key = normalizeAddress(address).split(',')[0].trim();
  return INDIA_CITY_COORDS[key] ?? null;
};

const waitForRateLimit = async () => {
  const now = Date.now();
  const elapsed = now - lastRequestAt;
  if (elapsed < MIN_INTERVAL_MS) {
    await new Promise((resolve) => setTimeout(resolve, MIN_INTERVAL_MS - elapsed));
  }
  lastRequestAt = Date.now();
};

const fetchFromNominatim = async (address) => {
  const params = new URLSearchParams({
    q: address,
    format: 'json',
    limit: '1',
    countrycodes: 'in',
  });

  const response = await fetch(`${NOMINATIM_URL}?${params}`, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Nominatim request failed (${response.status})`);
  }

  const results = await response.json();
  if (!Array.isArray(results) || results.length === 0) return null;

  const lat = parseFloat(results[0].lat);
  const lng = parseFloat(results[0].lon);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

  return { lat, lng };
};

const resolveCoordinates = async (address) => {
  const staticCoords = lookupStaticCity(address);
  if (staticCoords) return staticCoords;

  const trimmed = address.trim();
  const queries = trimmed.includes(',') ? [trimmed] : [trimmed, `${trimmed}, India`];

  for (const query of queries) {
    const coords = await fetchFromNominatim(query);
    if (coords) return coords;
  }

  return null;
};

const cacheCoordinates = async (address, coords) => {
  if (!coords) return;
  const normalized = normalizeAddress(address);
  await prisma.geocodeCache.upsert({
    where: { address: normalized },
    create: { address: normalized, lat: coords.lat, lng: coords.lng },
    update: { lat: coords.lat, lng: coords.lng, cachedAt: new Date() },
  });
};

const geocodeAddress = (address) => {
  if (!address?.trim()) return Promise.resolve(null);

  const task = queue.then(async () => {
    const normalized = normalizeAddress(address);

    const cached = await prisma.geocodeCache.findUnique({ where: { address: normalized } });
    if (cached) return { lat: cached.lat, lng: cached.lng };

    const staticCoords = lookupStaticCity(address);
    if (staticCoords) {
      await cacheCoordinates(address, staticCoords);
      return staticCoords;
    }

    await waitForRateLimit();
    const coords = await resolveCoordinates(address.trim());
    if (coords) await cacheCoordinates(address, coords);

    return coords;
  });

  queue = task.catch(() => {});
  return task;
};

const geocodeTripLocations = async (source, destination) => {
  const sourceCoords = await geocodeAddress(source).catch((err) => {
    console.warn(`Geocoding failed for source "${source}":`, err.message);
    return null;
  });
  const destinationCoords = await geocodeAddress(destination).catch((err) => {
    console.warn(`Geocoding failed for destination "${destination}":`, err.message);
    return null;
  });

  return {
    sourceLat: sourceCoords?.lat ?? null,
    sourceLng: sourceCoords?.lng ?? null,
    destinationLat: destinationCoords?.lat ?? null,
    destinationLng: destinationCoords?.lng ?? null,
  };
};

const tripNeedsGeocoding = (trip) =>
  trip.sourceLat == null
  || trip.sourceLng == null
  || trip.destinationLat == null
  || trip.destinationLng == null;

const ensureTripCoordinates = async (trip) => {
  if (!trip || !tripNeedsGeocoding(trip)) return trip;

  const coords = await geocodeTripLocations(trip.source, trip.destination);
  const hasAny = Object.values(coords).some((v) => v != null);
  if (!hasAny) return trip;

  return prisma.trip.update({
    where: { id: trip.id },
    data: {
      sourceLat: coords.sourceLat ?? trip.sourceLat,
      sourceLng: coords.sourceLng ?? trip.sourceLng,
      destinationLat: coords.destinationLat ?? trip.destinationLat,
      destinationLng: coords.destinationLng ?? trip.destinationLng,
    },
    include: {
      vehicle: true,
      driver: true,
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });
};

export {
  geocodeAddress,
  geocodeTripLocations,
  ensureTripCoordinates,
  tripNeedsGeocoding,
  lookupStaticCity,
};
