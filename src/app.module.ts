import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { PatientsModule } from './patients/patients.module';
import { OrdersModule } from './orders/orders.module';
import { ResultsModule } from './results/results.module';
import { BillingModule } from './billing/billing.module';
import { AuthModule } from './auth/auth.module';
import { ExamTypesModule } from './exam-types/exam-types.module';
import { ExamCategoriesModule } from './exam-categories/exam-categories.module';
import { RolesModule } from './roles/roles.module';
import { PromotionsModule } from './promotions/promotions.module';
import { NavigationModule } from './navigation/navigation.module';

import databaseConfig from '../config/database.config';
import { User } from './users/entities/user.entity';
import { Role } from './roles/entities/role.entity';
import { Patient } from './patients/entities/patient.entity';
import { Order } from './orders/entities/order.entity';
import { OrderExam } from './orders/entities/order-exam.entity';
import { ExamType } from './exam-types/entities/exam-type.entity';
import { ExamCategory } from './exam-categories/entities/exam-category.entity';
import { Result } from './results/entities/result.entity';
import { Invoice } from './billing/entities/invoice.entity';
import { Promotion } from './promotions/entities/promotion.entity';
import { MenuItem } from './navigation/entities/menu-item.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('database.host'),
        port: configService.get<number>('database.port'),
        username: configService.get<string>('database.username'),
        password: configService.get<string>('database.password'),
        database: configService.get<string>('database.database'),
        entities: [
          User,
          Role,
          Patient,
          Order,
          OrderExam,
          ExamType,
          ExamCategory,
          Result,
          Invoice,
          Promotion,
          MenuItem,
        ],
        synchronize: process.env.DB_SYNC !== 'false', // Por defecto true, usar 'false' en QA/Prod
        dropSchema: process.env.DB_DROP_SCHEMA === 'true', // Por defecto false, usar 'true' si quieres limpiar la BD
        ssl:
          configService.get<string>('database.host') !== 'localhost'
            ? {
              rejectUnauthorized: false,
            }
            : false,
        logging: true,
      }),
      inject: [ConfigService],
    }),
    DatabaseModule,
    AuthModule,
    RolesModule,
    UsersModule,
    NavigationModule,
    PatientsModule,
    OrdersModule,
    ExamTypesModule,
    ExamCategoriesModule,
    ResultsModule,
    BillingModule,
    PromotionsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
