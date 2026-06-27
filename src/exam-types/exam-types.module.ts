import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamTypesService } from './exam-types.service';
import { ExamTypesController } from './exam-types.controller';
import { ExamType } from './entities/exam-type.entity';
import { ExamCategoriesModule } from '../exam-categories/exam-categories.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ExamType]),
    forwardRef(() => ExamCategoriesModule),
  ],
  controllers: [ExamTypesController],
  providers: [ExamTypesService],
  exports: [ExamTypesService], // Exportamos el servicio para usarlo en otros módulos
})
export class ExamTypesModule {}
