import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { CreateExamTypeDto } from './dto/create-exam-type.dto';
import { UpdateExamTypeDto } from './dto/update-exam-type.dto';
import { ExamType } from './entities/exam-type.entity';
import { ExamCategoriesService } from '../exam-categories/exam-categories.service';

@Injectable()
export class ExamTypesService {
  constructor(
    @InjectRepository(ExamType)
    private examTypeRepository: Repository<ExamType>,
    private examCategoriesService: ExamCategoriesService,
  ) { }

  async create(createExamTypeDto: CreateExamTypeDto): Promise<ExamType> {
    const examsInCategory = await this.examTypeRepository.find({
      where: { category: { id: createExamTypeDto.categoryId } },
    });

    const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    const normalizedInput = normalize(createExamTypeDto.name);
    
    const existingExam = examsInCategory.find(e => normalize(e.name) === normalizedInput);

    if (existingExam) {
      throw new ConflictException(
        `Ya existe un examen con el nombre '${createExamTypeDto.name}' en esta categoría`,
      );
    }

    const category = await this.examCategoriesService.findOne(createExamTypeDto.categoryId);

    const normalizedCategoryName = category.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]/g, '');
    const prefix = normalizedCategoryName.substring(0, 3).padEnd(3, 'X');

    const lastExam = await this.examTypeRepository.findOne({
      where: { code: ILike(`${prefix}-%`) },
      order: { code: 'DESC' },
    });

    let nextNumber = 1;
    if (lastExam && lastExam.code) {
      const lastNumberStr = lastExam.code.split('-')[1];
      if (lastNumberStr && !isNaN(parseInt(lastNumberStr, 10))) {
        nextNumber = parseInt(lastNumberStr, 10) + 1;
      }
    }

    createExamTypeDto.code = `${prefix}-${nextNumber.toString().padStart(4, '0')}`;

    const examType = this.examTypeRepository.create(createExamTypeDto);
    return await this.examTypeRepository.save(examType);
  }

  async findAll(
    categoryId?: string,
    isActive?: boolean,
    search?: string,
  ): Promise<ExamType[]> {
    const where: Record<string, any> = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (search) {
      // Normalize helper: strip accents + lowercase (pure JS, no DB extension needed)
      const normalize = (s: string) =>
        s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const q = normalize(search);

      // Load ALL records matching the base filters (categoryId / isActive),
      // then apply accent+case-insensitive filter entirely in JS.
      const all = await this.examTypeRepository.find({
        where,
        relations: ['category'],
        order: { createdAt: 'DESC' },
      });

      return all.filter(e =>
        normalize(e.name || '').includes(q) ||
        normalize(e.code || '').includes(q) ||
        normalize(e.description || '').includes(q),
      );
    }


    return await this.examTypeRepository.find({
      where,
      relations: ['category'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<ExamType> {
    const examType = await this.examTypeRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!examType) {
      throw new NotFoundException(
        `Tipo de examen con ID '${id}' no encontrado`,
      );
    }

    return examType;
  }

  async findByCode(code: string): Promise<ExamType> {
    const examType = await this.examTypeRepository.findOne({
      where: { code },
      relations: ['category'],
    });

    if (!examType) {
      throw new NotFoundException(
        `Tipo de examen con código '${code}' no encontrado`,
      );
    }

    return examType;
  }

  async update(
    id: string,
    updateExamTypeDto: UpdateExamTypeDto,
  ): Promise<ExamType> {
    const examType = await this.findOne(id);

    if (updateExamTypeDto.code && updateExamTypeDto.code !== examType.code) {
      const existingExamTypeCode = await this.examTypeRepository.findOne({
        where: { code: updateExamTypeDto.code },
      });

      if (existingExamTypeCode) {
        throw new ConflictException(
          `El código de examen '${updateExamTypeDto.code}' ya está en uso`,
        );
      }
    }

    if (updateExamTypeDto.name || updateExamTypeDto.categoryId) {
      const nameToCheck = updateExamTypeDto.name || examType.name;
      const categoryIdToCheck = updateExamTypeDto.categoryId || examType.categoryId;
      
      const examsInCategory = await this.examTypeRepository.find({
        where: { category: { id: categoryIdToCheck } }
      });

      const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
      const normalizedInput = normalize(nameToCheck);
      
      const existingExam = examsInCategory.find(e => 
        e.id !== id && normalize(e.name) === normalizedInput
      );

      if (existingExam) {
        throw new ConflictException(
          `Ya existe un examen con el nombre '${nameToCheck}' en esta categoría`,
        );
      }
    }

    Object.assign(examType, updateExamTypeDto);
    return await this.examTypeRepository.save(examType);
  }

  async remove(id: string): Promise<void> {
    const examType = await this.findOne(id);

    const orderExamsCount = await this.examTypeRepository
      .createQueryBuilder('examType')
      .innerJoin('examType.orderExams', 'orderExam')
      .where('examType.id = :id', { id })
      .getCount();

    if (orderExamsCount > 0) {
      throw new BadRequestException(
        'No se puede eliminar el tipo de examen porque está siendo usado en ordenes existentes',
      );
    }

    await this.examTypeRepository.remove(examType);
  }

  async getActiveExamTypes(): Promise<ExamType[]> {
    return await this.examTypeRepository.find({
      where: { isActive: true },
      relations: ['category'],
      order: { name: 'ASC' },
    });
  }
}
