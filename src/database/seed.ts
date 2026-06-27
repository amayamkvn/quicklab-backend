import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { MvpSeeder } from './seeders/mvp-seeder';

// Cargar variables de entorno
config();

const configService = new ConfigService();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: configService.get('DB_HOST') || 'localhost',
  port: configService.get('DB_PORT') || 5432,
  username: configService.get('DB_USERNAME') || 'postgres',
  password: configService.get('DB_PASSWORD') || 'postgres',
  database: configService.get('DB_DATABASE') || 'laboratory_db',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: false,
});

async function runSeeder() {
  console.log('🔌 Conectando a la base de datos...');

  try {
    await AppDataSource.initialize();
    console.log('✅ Conexión establecida');
    console.log('');

    // Ejecutar seeder de MVP
    const mvpSeeder = new MvpSeeder(AppDataSource);
    await mvpSeeder.run();
    console.log('');
    console.log('✨ Todos los seeders ejecutados exitosamente');
  } catch (error) {
    console.error('❌ Error ejecutando seeders:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
    console.log('');
    console.log('👋 Conexión cerrada');
    process.exit(0);
  }
}

void runSeeder();
