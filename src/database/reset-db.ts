import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { MvpSeeder } from './seeders/mvp-seeder';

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

async function runReset() {
  console.log('🔌 Conectando a la base de datos...');
  try {
    await AppDataSource.initialize();
    console.log('✅ Conexión establecida');

    console.log('🗑️ Eliminando datos de la base de datos...');
    await AppDataSource.dropDatabase();
    await AppDataSource.synchronize();
    console.log('✅ Base de datos limpia y sincronizada');

    // Ejecutar seeder de MVP
    const mvpSeeder = new MvpSeeder(AppDataSource);
    await mvpSeeder.run();
    console.log('✨ Base de datos reiniciada con éxito');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await AppDataSource.destroy();
    process.exit(0);
  }
}

void runReset();
