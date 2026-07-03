const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');

async function main() {
  const adminEmail = 'admin@store-rating.com';
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (existing) {
    console.log('Admin user already exists, skipping seed.');
    return;
  }

  const passwordHash = await bcrypt.hash('Admin@123456', 10);

  await prisma.user.create({
    data: {
      name: 'System Administrator Account',
      email: adminEmail,
      passwordHash,
      address: '123 Admin Headquarters Boulevard, Suite 100, Corporate City, State 12345, United States of America',
      role: 'ADMIN',
    },
  });

  console.log('Seeded default admin account:');
  console.log('  Email: admin@store-rating.com');
  console.log('  Password: Admin@123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
