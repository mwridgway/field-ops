import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient({});

async function main() {
  console.log('Starting seed...');

  // Check if admin already exists
  const existingAdmin = await prisma.employee.findUnique({
    where: { phoneNumber: '+27123456789' },
  });

  if (existingAdmin) {
    console.log('Admin user already exists. Skipping seed.');
    return;
  }

  // Create default admin employee
  const pinHash = await bcrypt.hash('1234', 10);

  const admin = await prisma.employee.create({
    data: {
      name: 'Admin User',
      phoneNumber: '+27123456789',
      pinHash,
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log('Created admin user:', admin);
  console.log('');
  console.log('='.repeat(50));
  console.log('DEFAULT ADMIN CREDENTIALS');
  console.log('='.repeat(50));
  console.log('Phone Number: +27123456789');
  console.log('PIN: 1234');
  console.log('');
  console.log('IMPORTANT: Change these credentials in production!');
  console.log('='.repeat(50));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
