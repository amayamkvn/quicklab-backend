import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { DatabaseService } from './database/database.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly databaseService: DatabaseService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health/database')
  async testDatabaseConnection() {
    try {
      const isConnected = await this.databaseService.testConnection();
      const dbInfo = await this.databaseService.getDatabaseInfo();

      return {
        status: isConnected ? 'success' : 'error',
        message: isConnected
          ? 'Conexión exitosa a la base de datos'
          : 'Error al conectar con la base de datos',
        database: dbInfo,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Error al probar la conexión con la base de datos',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }
}
