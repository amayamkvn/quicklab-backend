import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ExamCategoriesService } from './exam-categories.service';
import { CreateExamCategoryDto } from './dto/create-exam-category.dto';
import { UpdateExamCategoryDto } from './dto/update-exam-category.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('exam-categories')
@ApiBearerAuth()
@Controller('exam-categories')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamCategoriesController {
    constructor(private readonly examCategoriesService: ExamCategoriesService) { }

    @Post()
    @Roles('admin', 'doctor')
    create(@Body() createDto: CreateExamCategoryDto) {
        return this.examCategoriesService.create(createDto);
    }

    @Get()
    @Roles('admin', 'doctor', 'recepcionista')
    findAll() {
        return this.examCategoriesService.findAll();
    }

    @Get(':id')
    @Roles('admin', 'doctor', 'recepcionista')
    findOne(@Param('id') id: string) {
        return this.examCategoriesService.findOne(id);
    }

    @Patch(':id')
    @Roles('admin', 'doctor')
    update(@Param('id') id: string, @Body() updateDto: UpdateExamCategoryDto) {
        return this.examCategoriesService.update(id, updateDto);
    }

    @Delete(':id')
    @Roles('admin', 'doctor')
    remove(@Param('id') id: string) {
        return this.examCategoriesService.remove(id);
    }
}
