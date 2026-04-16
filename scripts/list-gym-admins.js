const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  try {
    const users = await prisma.user.findMany({
      where: { role: 'GYM_ADMIN' },
      select: {
        id: true,
        name: true,
        email: true,
        gymId: true,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    console.log(JSON.stringify(users, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
