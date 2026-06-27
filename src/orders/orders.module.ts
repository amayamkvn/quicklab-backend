import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Order } from './entities/order.entity';
import { OrderExam } from './entities/order-exam.entity';
import { Result } from '../results/entities/result.entity';
import { Patient } from '../patients/entities/patient.entity';
import { PatientsModule } from '../patients/patients.module';
import { ExamTypesModule } from '../exam-types/exam-types.module';
import { UsersModule } from '../users/users.module';

import { ExamCategory } from '../exam-categories/entities/exam-category.entity';
import { ExamType } from '../exam-types/entities/exam-type.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderExam, Result, Patient, ExamCategory, ExamType]),
    PatientsModule,
    ExamTypesModule,
    UsersModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService, TypeOrmModule],
})
export class OrdersModule {}
