import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { ExamTypesService } from './exam-types.service';
import { CreateExamTypeDto } from './dto/create-exam-type.dto';
import { UpdateExamTypeDto } from './dto/update-exam-type.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('exam-types')
@ApiBearerAuth()
@Controller('exam-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamTypesController {
  constructor(private readonly examTypesService: ExamTypesService) { }

  @Post()
  @Roles('admin', 'doctor')
  @ApiOperation({ summary: 'Crear un nuevo tipo de examen' })
  create(@Body() createExamTypeDto: CreateExamTypeDto) {
    return this.examTypesService.create(createExamTypeDto);
  }

  @Get()
  @Roles('admin', 'doctor', 'recepcionista')
  @ApiOperation({ summary: 'Obtener todos los tipos de examen' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Filtrar por categoría' })
  @ApiQuery({ name: 'isActive', required: false, type: 'string', description: 'Filtrar por estado activo' })
  @ApiQuery({ name: 'search', required: false, type: 'string', description: 'Buscar por nombre o código' })
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('isActive') isActive?: string,
    @Query('search') search?: string,
  ) {
    const isActiveBoolean =
      isActive === 'true' ? true : isActive === 'false' ? false : undefined;
    return this.examTypesService.findAll(categoryId, isActiveBoolean, search);
  }

  @Get('active')
  @Roles('admin', 'doctor', 'recepcionista')
  @ApiOperation({ summary: 'Obtener solo tipos de examen activos' })
  getActiveExamTypes() {
    return this.examTypesService.getActiveExamTypes();
  }

  @Get(':id')
  @Roles('admin', 'doctor', 'recepcionista')
  @ApiOperation({ summary: 'Obtener un tipo de examen por ID' })
  findOne(@Param('id') id: string) {
    return this.examTypesService.findOne(id);
  }

  @Get('code/:code')
  @Roles('admin', 'doctor', 'recepcionista')
  @ApiOperation({ summary: 'Obtener un tipo de examen por código' })
  findByCode(@Param('code') code: string) {
    return this.examTypesService.findByCode(code);
  }

  @Patch(':id')
  @Roles('admin', 'doctor')
  @ApiOperation({ summary: 'Actualizar un tipo de examen' })
  update(
    @Param('id') id: string,
    @Body() updateExamTypeDto: UpdateExamTypeDto,
  ) {
    return this.examTypesService.update(id, updateExamTypeDto);
  }

  @Delete(':id')
  @Roles('admin', 'doctor')
  @ApiOperation({ summary: 'Eliminar un tipo de examen' })
  remove(@Param('id') id: string) {
    return this.examTypesService.remove(id);
  }
}
