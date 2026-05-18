import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.enableCors({ origin: config.get<string>('corsOrigin') });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Parking Garage API')
    .setDescription('Endpoints for floors, bays, spots, and parking sessions.')
    .setVersion('1.0')
    .addTag('health')
    .addTag('floors')
    .addTag('bays')
    .addTag('spots')
    .addTag('parking')
    .build();
  const document = cleanupOpenApiDoc(
    SwaggerModule.createDocument(app, swaggerConfig)
  );
  SwaggerModule.setup('docs', app, document, {
    jsonDocumentUrl: 'docs/json',
    yamlDocumentUrl: 'docs/yaml'
  });

  const port = config.get<number>('port', 3000);
  await app.listen(port);
}

void bootstrap();
