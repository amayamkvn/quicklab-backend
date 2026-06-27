import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async testConnection(): Promise<boolean> {
    try {
      await this.dataSource.query('SELECT 1');
      return true;
    } catch (error) {
      console.error('Error al conectar con la base de datos:', error);
      return false;
    }
  }

  async getDatabaseInfo(): Promise<any> {
    try {
      const result = await this.dataSource.query(`
        SELECT 
          current_database() as database_name,
          current_user as user_name,
          version() as postgres_version
      `);
      return result[0];
    } catch (error) {
      console.error('Error al obtener información de la base de datos:', error);
      throw error;
    }
  }
}
