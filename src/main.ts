import 'dotenv/config';
import {
  ClassSerializerInterceptor,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { useContainer } from 'class-validator';
import { AppModule } from './app.module';
import validationOptions from './utils/validation-options';
import { AllConfigType } from './config/config.type';
import { ResolvePromisesInterceptor } from './utils/serializer.interceptor';
import { LoggingInterceptor } from './utils/logging.interceptor';
import fs from 'fs';
import cors from 'cors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  const configService = app.get(ConfigService<AllConfigType>);

  app.enableShutdownHooks();
  app.setGlobalPrefix(
    configService.getOrThrow('app.apiPrefix', { infer: true }),
    {
      exclude: ['/'],
    },
  );
  app.enableVersioning({
    type: VersioningType.URI,
  });
  app.useGlobalPipes(new ValidationPipe(validationOptions));
  app.useGlobalInterceptors(
    // LoggingInterceptor logs all HTTP requests and responses
    new LoggingInterceptor(),
    // ResolvePromisesInterceptor is used to resolve promises in responses because class-transformer can't do it
    // https://github.com/typestack/class-transformer/issues/549
    new ResolvePromisesInterceptor(),
    new ClassSerializerInterceptor(app.get(Reflector)),
  );

  console.log(
    `App is running in ${configService.getOrThrow('app.nodeEnv', { infer: true })} mode`,
  );
  console.log(
    `App is running on ${configService.getOrThrow('app.backendDomain', {
      infer: true,
    })}:${configService.getOrThrow('app.port', { infer: true })}`,
  );

  app.use(
    cors({
      origin: configService.getOrThrow('app.corsOrigin', { infer: true }),
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    }),
  );

  // Only enable Swagger in non-production environments
  const nodeEnv = configService.getOrThrow('app.nodeEnv', { infer: true });
  if (nodeEnv !== 'production') {
    const options = new DocumentBuilder()
      .setTitle('API')
      .setDescription('API docs')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, options);
    SwaggerModule.setup('docs', app, document);

    fs.writeFileSync('./swagger.json', JSON.stringify(document, null, 2));

    console.log(`Swagger UI is available at /docs`);
  } else {
    console.log('Swagger UI is disabled in production mode');
  }

  await app.listen(configService.getOrThrow('app.port', { infer: true }));
}
void bootstrap();
