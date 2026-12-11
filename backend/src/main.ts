import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import 'dotenv/config.js';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.enableShutdownHooks();
  app.useGlobalPipes(new ValidationPipe());

  //start swagger
  const configuration = new DocumentBuilder()
    .setTitle('NestJS API')
    .setDescription('The NestJS API description')
    .setTermsOfService('https://nestjs.com/terms')
    .addServer(`http://localhost:${config.get<string>('PORT') ?? 3000}`)
    .setVersion('v1.0.0')
    .build();
  const document = SwaggerModule.createDocument(app, configuration);
  SwaggerModule.setup('api', app, document);

  await app.listen(config.get<string>('PORT') ?? 3000);
}
await bootstrap();
