import 'dotenv/config';
import bcrypt from 'bcrypt';
import prisma from '../src/config/db.js';
import { lookupStaticCity } from '../src/utils/geocode.js';

const coordsFor = (source, destination) => {
  const s = lookupStaticCity(source);
  const d = lookupStaticCity(destination);
  return {
    sourceLat: s?.lat ?? null,
    sourceLng: s?.lng ?? null,
    destinationLat: d?.lat ?? null,
    destinationLng: d?.lng ?? null,
  };
};

async function main() {
  console.log('Seeding database...');

  await prisma.notification.deleteMany();
  await prisma.notificationLog.deleteMany();
  await prisma.fuelLog.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Password123!', 10);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Alice Fleet',
        email: 'fleet@transitops.com',
        passwordHash,
        role: 'FLEET_MANAGER',
      },
    }),
    prisma.user.create({
      data: {
        name: 'Bob Driver',
        email: 'driver@transitops.com',
        passwordHash,
        role: 'DRIVER',
      },
    }),
    prisma.user.create({
      data: {
        name: 'Carol Safety',
        email: 'safety@transitops.com',
        passwordHash,
        role: 'SAFETY_OFFICER',
      },
    }),
    prisma.user.create({
      data: {
        name: 'Dan Analyst',
        email: 'analyst@transitops.com',
        passwordHash,
        role: 'FINANCIAL_ANALYST',
      },
    }),
  ]);

  const [fleetManager] = users;

  const vehicles = await Promise.all([
    prisma.vehicle.create({
      data: {
        registrationNumber: 'MH-01-AB-1234',
        name: 'Truck Alpha',
        type: 'Heavy Truck',
        maxLoadCapacity: 10000,
        odometer: 45000,
        acquisitionCost: 850000,
        status: 'AVAILABLE',
        region: 'West',
      },
    }),
    prisma.vehicle.create({
      data: {
        registrationNumber: 'DL-02-CD-5678',
        name: 'Van Beta',
        type: 'Light Van',
        maxLoadCapacity: 1500,
        odometer: 22000,
        acquisitionCost: 350000,
        status: 'ON_TRIP',
        region: 'North',
      },
    }),
    prisma.vehicle.create({
      data: {
        registrationNumber: 'KA-03-EF-9012',
        name: 'Truck Gamma',
        type: 'Medium Truck',
        maxLoadCapacity: 5000,
        odometer: 78000,
        acquisitionCost: 620000,
        status: 'IN_SHOP',
        region: 'South',
      },
    }),
    prisma.vehicle.create({
      data: {
        registrationNumber: 'TN-04-GH-3456',
        name: 'Truck Delta',
        type: 'Heavy Truck',
        maxLoadCapacity: 12000,
        odometer: 120000,
        acquisitionCost: 900000,
        status: 'RETIRED',
        region: 'East',
      },
    }),
    prisma.vehicle.create({
      data: {
        registrationNumber: 'GJ-05-IJ-7890',
        name: 'Van Epsilon',
        type: 'Light Van',
        maxLoadCapacity: 2000,
        odometer: 15000,
        acquisitionCost: 280000,
        status: 'AVAILABLE',
        region: 'West',
      },
    }),
  ]);

  const [truckAlpha, vanBeta, truckGamma, , vanEpsilon] = vehicles;

  const drivers = await Promise.all([
    prisma.driver.create({
      data: {
        name: 'Raj Kumar',
        licenseNumber: 'DL-2019-001',
        licenseCategory: 'HMV',
        licenseExpiryDate: new Date('2027-06-15'),
        contactNumber: '+91-9876543210',
        safetyScore: 95,
        status: 'AVAILABLE',
      },
    }),
    prisma.driver.create({
      data: {
        name: 'Suresh Patel',
        licenseNumber: 'MH-2020-002',
        licenseCategory: 'HMV',
        licenseExpiryDate: new Date('2026-12-01'),
        contactNumber: '+91-9876543211',
        safetyScore: 88,
        status: 'ON_TRIP',
      },
    }),
    prisma.driver.create({
      data: {
        name: 'Expired License Driver',
        licenseNumber: 'KA-2018-003',
        licenseCategory: 'LMV',
        licenseExpiryDate: new Date('2024-01-01'),
        contactNumber: '+91-9876543212',
        safetyScore: 70,
        status: 'AVAILABLE',
      },
    }),
    prisma.driver.create({
      data: {
        name: 'Suspended Driver',
        licenseNumber: 'TN-2021-004',
        licenseCategory: 'HMV',
        licenseExpiryDate: new Date('2028-03-20'),
        contactNumber: '+91-9876543213',
        safetyScore: 45,
        status: 'SUSPENDED',
      },
    }),
    prisma.driver.create({
      data: {
        name: 'Priya Sharma',
        licenseNumber: 'GJ-2022-005',
        licenseCategory: 'LMV',
        licenseExpiryDate: new Date('2029-08-10'),
        contactNumber: '+91-9876543214',
        safetyScore: 92,
        status: 'OFF_DUTY',
      },
    }),
  ]);

  const [, sureshPatel] = drivers;

  const completedTrip = await prisma.trip.create({
    data: {
      source: 'Mumbai',
      destination: 'Pune',
      ...coordsFor('Mumbai', 'Pune'),
      vehicleId: truckAlpha.id,
      driverId: drivers[0].id,
      cargoWeight: 8000,
      plannedDistance: 150,
      actualDistance: 155,
      fuelConsumed: 45,
      revenue: 25000,
      status: 'COMPLETED',
      createdById: fleetManager.id,
      dispatchedAt: new Date('2025-11-01T08:00:00Z'),
      completedAt: new Date('2025-11-01T14:00:00Z'),
    },
  });

  await prisma.trip.create({
    data: {
      source: 'Delhi',
      destination: 'Jaipur',
      ...coordsFor('Delhi', 'Jaipur'),
      vehicleId: vanBeta.id,
      driverId: sureshPatel.id,
      cargoWeight: 1200,
      plannedDistance: 280,
      status: 'DISPATCHED',
      createdById: fleetManager.id,
      dispatchedAt: new Date(),
    },
  });

  await prisma.trip.create({
    data: {
      source: 'Bangalore',
      destination: 'Chennai',
      ...coordsFor('Bangalore', 'Chennai'),
      vehicleId: vanEpsilon.id,
      driverId: drivers[0].id,
      cargoWeight: 1000,
      plannedDistance: 350,
      status: 'DRAFT',
      createdById: fleetManager.id,
    },
  });

  await prisma.maintenanceLog.create({
    data: {
      vehicleId: truckGamma.id,
      type: 'Engine Overhaul',
      description: 'Full engine rebuild and inspection',
      cost: 45000,
      status: 'ACTIVE',
      startDate: new Date('2025-12-01'),
    },
  });

  await prisma.fuelLog.create({
    data: {
      vehicleId: truckAlpha.id,
      tripId: completedTrip.id,
      liters: 45,
      cost: 4500,
      date: new Date('2025-11-01'),
    },
  });

  await prisma.fuelLog.create({
    data: {
      vehicleId: vanBeta.id,
      liters: 30,
      cost: 3000,
      date: new Date('2025-12-15'),
    },
  });

  await prisma.expense.create({
    data: {
      vehicleId: truckAlpha.id,
      type: 'TOLL',
      amount: 850,
      date: new Date('2025-11-01'),
      description: 'Mumbai-Pune expressway toll',
    },
  });

  await prisma.expense.create({
    data: {
      vehicleId: vanBeta.id,
      type: 'OTHER',
      amount: 500,
      date: new Date('2025-12-10'),
      description: 'Parking fees',
    },
  });

  console.log('Seed completed.');
  console.log('Users (password: Password123!):');
  users.forEach((u) => console.log(`  ${u.role}: ${u.email}`));

  await prisma.orgSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      depotName: 'TransitOps Central Depot',
      currency: 'INR',
      distanceUnit: 'KILOMETERS',
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
