import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Result, ResultStatus } from './entities/result.entity';
import { CreateResultDto } from './dto/create-result.dto';
import { UpdateResultDto } from './dto/update-result.dto';

@Injectable()
export class ResultsService {
  constructor(
    @InjectRepository(Result)
    private resultsRepository: Repository<Result>,
  ) {}

  async create(createResultDto: CreateResultDto): Promise<Result> {
    const result = this.resultsRepository.create(createResultDto);
    return this.resultsRepository.save(result);
  }

  async findAll(): Promise<Result[]> {
    return this.resultsRepository.find({
      relations: ['patient', 'order', 'examType', 'processedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Result> {
    const result = await this.resultsRepository.findOne({
      where: { id },
      relations: ['patient', 'order', 'examType', 'processedBy'],
    });

    if (!result) {
      throw new NotFoundException('Result not found');
    }

    return result;
  }

  async findByPatient(patientId: string): Promise<Result[]> {
    return this.resultsRepository.find({
      where: { patientId },
      relations: ['patient', 'order', 'examType', 'processedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByOrder(orderId: string): Promise<Result[]> {
    return this.resultsRepository.find({
      where: { orderId },
      relations: ['patient', 'order', 'examType', 'processedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByStatus(status: ResultStatus): Promise<Result[]> {
    return this.resultsRepository.find({
      where: { status },
      relations: ['patient', 'order', 'examType', 'processedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(
    id: string,
    updateResultDto: UpdateResultDto,
    userId?: string,
  ): Promise<Result> {
    const result = await this.findOne(id);

    // Actualizar campos según el estado
    if (
      updateResultDto.status === ResultStatus.IN_PROCESS &&
      !result.processedById &&
      userId
    ) {
      result.processedById = userId;
      result.processedAt = new Date();
    }

    if (
      updateResultDto.status === ResultStatus.COMPLETED &&
      !result.processedById &&
      userId
    ) {
      result.processedById = userId;
      result.processedAt = new Date();
    }

    if (
      updateResultDto.status === ResultStatus.DELIVERED &&
      !result.isDelivered
    ) {
      result.isDelivered = true;
      result.deliveredAt = new Date();
    }

    Object.assign(result, updateResultDto);
    return this.resultsRepository.save(result);
  }

  async remove(id: string): Promise<void> {
    const result = await this.findOne(id);
    await this.resultsRepository.remove(result);
  }

  async markAsDelivered(id: string): Promise<Result> {
    const result = await this.findOne(id);
    result.isDelivered = true;
    result.deliveredAt = new Date();
    result.status = ResultStatus.DELIVERED;
    return this.resultsRepository.save(result);
  }
}
