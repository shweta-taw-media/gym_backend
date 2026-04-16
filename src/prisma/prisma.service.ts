import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient as BasePrismaClient } from '../../node_modules/.prisma/client';

@Injectable()
export class PrismaService extends BasePrismaClient implements OnModuleInit {
  constructor() {
    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async enableShutdownHooks(app: INestApplication) {
    process.on('beforeExit', async () => {
      await app.close();
    });
  }
}
