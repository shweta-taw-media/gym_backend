const { PrismaClient } = require('@prisma/client');

async function run() {
  const prisma = new PrismaClient();
  try {
    const users = await prisma.user.findMany({
      where: { role: 'GYM_ADMIN' },
      select: { name: true, email: true, isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    console.log(JSON.stringify(users, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
