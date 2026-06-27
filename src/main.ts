import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { MvpSeeder } from './database/seeders/mvp-seeder';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Ejecutar seeder de desarrollo al iniciar (solo en desarrollo o si se fuerza)
  if (process.env.NODE_ENV !== 'production' || process.env.RUN_SEEDER === 'true') {
    console.log('\n🌱 Ejecutando seeder de MVP...\n');
    const dataSource = app.get(DataSource);
    const mvpSeeder = new MvpSeeder(dataSource);
    await mvpSeeder.run();
  }

  // Habilitar CORS
  app.enableCors();

  // Configurar validación global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Automáticamente remueve propiedades no declaradas en el DTO
      transform: true,
    }),
  );

  // Interceptor global para transformar respuestas a formato estándar
  app.useGlobalInterceptors(new TransformInterceptor());

  // Configurar Swagger/OpenAPI
  const config = new DocumentBuilder()
    .setTitle('Project Lab API')
    .setDescription(
      'API REST para el sistema de gestión de laboratorio clínico',
    )
    .setVersion('1.0')
    .addTag('auth', 'Autenticación y autorización')
    .addTag('users', 'Gestión de usuarios')
    .addTag('roles', 'Gestión de roles y permisos')
    .addTag('patients', 'Gestión de pacientes')
    .addTag('orders', 'Gestión de ordenes')
    .addTag('exam-types', 'Tipos de exámenes')
    .addTag('exams', 'Gestión de exámenes')
    .addTag('results', 'Resultados de exámenes')
    .addTag('billing', 'Facturación')
    .addTag('medical-records', 'Historias clínicas')
    .addTag('promotions', 'Promociones y descuentos')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');

  console.log(`
  ╔═══════════════════════════════════════════════════════════════╗
  ║                                                               ║
  ║   🚀 Project Lab API Server                                  ║
  ║                                                               ║
  ║   📡 Server running on:  http://localhost:${port}              ║
  ║   📚 Swagger API docs:   http://localhost:${port}/api         ║
  ║   ❤️  Health check:       http://localhost:${port}/health/database
  ║                                                               ║
  ╚═══════════════════════════════════════════════════════════════╝
  `);
}
void bootstrap();
