import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import {
  DocumentBuilder,
  SwaggerCustomOptions,
  SwaggerModule
} from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { AppModule } from './app.module';

const API_DESCRIPTION = `
REST API for a multi-floor parking garage.

The API is organized into four resource groups:

- **floors** — top-level levels of the garage.
- **bays** — groups of spots within a floor.
- **spots** — individual parking spaces.
- **parking** — open/close parking sessions for a vehicle (\`/cars/check-in\`, \`/cars/check-out\`).

### Conventions

- All identifiers are UUIDs.
- All timestamps are ISO-8601 in UTC.
- License plates are trimmed and uppercased before storage and lookup.
- Fees are returned in **cents** (integers) to avoid floating-point math; partial hours round **up** to the next billed hour at \`HOURLY_RATE_CENTS\`.

### Errors

Non-2xx responses follow the standard NestJS envelope:

\`\`\`json
{ "statusCode": 409, "message": "spot <id> is already occupied", "error": "Conflict" }
\`\`\`

Validation failures (handled by \`nestjs-zod\`) return \`400 Bad Request\` with a list of issues in \`message\`.
`.trim();

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.enableCors({ origin: config.get<string>('corsOrigin') });

  const port = config.get<number>('port', 3000);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Parking Garage API')
    .setDescription(API_DESCRIPTION)
    .setVersion('1.0.0')
    .setContact(
      'Liatrio App Modernization',
      'https://github.com/liatrio',
      'eng@liatrio.example'
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer(`http://localhost:${port}`, 'Local development')
    .addTag('health', 'Liveness + readiness probe for the API and database.')
    .addTag('floors', 'Create and list floors in the garage.')
    .addTag('bays', 'Create and list bays grouped under a floor.')
    .addTag(
      'spots',
      'Create, list, fetch, and override the status of individual parking spots.'
    )
    .addTag(
      'parking',
      'Check vehicles in and out by license plate. Returns session info and a fee breakdown on check-out.'
    )
    .build();

  const document = cleanupOpenApiDoc(
    SwaggerModule.createDocument(app, swaggerConfig)
  );

  const swaggerOptions: SwaggerCustomOptions = {
    jsonDocumentUrl: 'docs/json',
    yamlDocumentUrl: 'docs/yaml',
    customSiteTitle: 'Parking Garage API — Docs',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      tryItOutEnabled: true,
      defaultModelsExpandDepth: 1,
      defaultModelExpandDepth: 2,
      docExpansion: 'list'
    }
  };

  SwaggerModule.setup('docs', app, document, swaggerOptions);

  await app.listen(port);
}

void bootstrap();
