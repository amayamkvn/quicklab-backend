import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExamCategory } from './entities/exam-category.entity';
import { CreateExamCategoryDto } from './dto/create-exam-category.dto';
import { UpdateExamCategoryDto } from './dto/update-exam-category.dto';

@Injectable()
export class ExamCategoriesService {
    constructor(
        @InjectRepository(ExamCategory)
        private readonly examCategoryRepository: Repository<ExamCategory>,
    ) { }

    async create(createDto: CreateExamCategoryDto): Promise<ExamCategory> {
        const allCategories = await this.examCategoryRepository.find();
        const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
        const normalizedInput = normalize(createDto.name);
        
        const existing = allCategories.find(c => normalize(c.name) === normalizedInput);

        if (existing) {
            throw new ConflictException(`La categoría "${createDto.name}" ya existe`);
        }

        const category = this.examCategoryRepository.create(createDto);
        return this.examCategoryRepository.save(category);
    }

    async findAll(): Promise<ExamCategory[]> {
        return this.examCategoryRepository.find({
            order: { name: 'ASC' },
        });
    }

    async findOne(id: string): Promise<ExamCategory> {
        const category = await this.examCategoryRepository.findOne({
            where: { id },
            relations: ['examTypes'],
        });
        if (!category) {
            throw new NotFoundException(`Categoría con ID "${id}" no encontrada`);
        }
        return category;
    }

    async update(id: string, updateDto: UpdateExamCategoryDto): Promise<ExamCategory> {
        const category = await this.findOne(id);

        if (updateDto.name && updateDto.name !== category.name) {
            const allCategories = await this.examCategoryRepository.find();
            const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
            const normalizedInput = normalize(updateDto.name);
            
            const existing = allCategories.find(c => 
                c.id !== id && normalize(c.name) === normalizedInput
            );

            if (existing) {
                throw new ConflictException(`La categoría "${updateDto.name}" ya existe`);
            }
        }

        Object.assign(category, updateDto);
        return this.examCategoryRepository.save(category);
    }

    async remove(id: string): Promise<void> {
        const category = await this.findOne(id);
        await this.examCategoryRepository.remove(category);
    }
}
