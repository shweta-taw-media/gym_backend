import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Gym Management SaaS API')
    .setDescription('Backend APIs for super admin, gym admin, and members')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, swaggerDocument);

  const port = Number(process.env.PORT ?? 3000);
  const baseUrl = 'http://localhost:' + port;

  await app.listen(port);

  logger.log('API is running at: ' + baseUrl);
  logger.log('Swagger UI: ' + baseUrl + '/api/docs');
  logger.log('Swagger JSON: ' + baseUrl + '/api/docs-json');
}
bootstrap();
