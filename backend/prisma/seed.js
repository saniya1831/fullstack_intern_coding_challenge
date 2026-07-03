const bcrypt = require('bcrypt');
const prisma = require('../src/lib/prisma');

const DEMO_PASSWORD = 'DemoUser@123456';

async function upsertUser({ email, name, address, role, passwordHash }) {
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name, address, role, passwordHash },
  });
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const admin = await upsertUser({
    email: 'admin@store-rating.com',
    name: 'System Administrator Account',
    address: '123 Admin Headquarters Boulevard, Suite 100, Corporate City, State 12345, United States of America',
    role: 'ADMIN',
    passwordHash: await bcrypt.hash('Admin@123456', 10),
  });

  const storeOwner = await upsertUser({
    email: 'owner@store-rating.com',
    name: 'Demo Store Owner Account',
    address: '456 Commerce Street, Retail District, Metro City, State 54321, United States of America',
    role: 'STORE_OWNER',
    passwordHash,
  });

  const normalUser = await upsertUser({
    email: 'user@store-rating.com',
    name: 'Demo Normal User Account',
    address: '789 Residential Avenue, Suburban Town, State 67890, United States of America',
    role: 'NORMAL_USER',
    passwordHash,
  });

  const existingStore = await prisma.store.findUnique({
    where: { email: 'store@demo-rating.com' },
  });

  if (!existingStore) {
    const store = await prisma.store.create({
      data: {
        name: 'Demo Electronics Superstore Location',
        email: 'store@demo-rating.com',
        address: '100 Shopping Mall Drive, Central Plaza, Metro City, State 54321, United States of America',
        ownerId: storeOwner.id,
      },
    });

    await prisma.rating.create({
      data: {
        userId: normalUser.id,
        storeId: store.id,
        value: 4,
      },
    });
  }

  console.log('Seed complete. Demo accounts:');
  console.log('  Admin:       admin@store-rating.com / Admin@123456');
  console.log('  Store Owner: owner@store-rating.com / DemoUser@123456');
  console.log('  Normal User: user@store-rating.com / DemoUser@123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
