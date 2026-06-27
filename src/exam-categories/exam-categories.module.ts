import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamCategoriesService } from './exam-categories.service';
import { ExamCategoriesController } from './exam-categories.controller';
import { ExamCategory } from './entities/exam-category.entity';

@Module({
    imports: [TypeOrmModule.forFeature([ExamCategory])],
    controllers: [ExamCategoriesController],
    providers: [ExamCategoriesService],
    exports: [ExamCategoriesService],
})
export class ExamCategoriesModule { }
