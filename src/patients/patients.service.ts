import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './entities/patient.entity';
import { Order } from '../orders/entities/order.entity';
import { Result } from '../results/entities/result.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private patientsRepository: Repository<Patient>,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(Result)
    private resultsRepository: Repository<Result>,
  ) {}

  /** Adds the calculated `age` as an own property so it is serialized in JSON */
  private withAge(patient: Patient): any {
    const today = new Date();
    const birthDate = new Date(patient.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    // Spread the entity properties to avoid getter mutation errors
    return {
      ...patient,
      age
    };
  }

  async create(createPatientDto: CreatePatientDto): Promise<Patient> {
    // Verificar si el documento ya existe
    const existingPatient = await this.patientsRepository.findOne({
      where: { documentNumber: createPatientDto.documentNumber },
    });

    if (existingPatient) {
      throw new ConflictException('Document number already exists');
    }

    const patient = this.patientsRepository.create(createPatientDto);
    return this.patientsRepository.save(patient);
  }

  async findAll(): Promise<Patient[]> {
    const patients = await this.patientsRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
    return patients.map(p => this.withAge(p));
  }

  async findOne(id: string): Promise<Patient> {
    const patient = await this.patientsRepository.findOne({
      where: { id, isActive: true },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return this.withAge(patient);
  }

  async findByDocument(documentNumber: string): Promise<Patient> {
    const patient = await this.patientsRepository.findOne({
      where: { documentNumber, isActive: true },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return this.withAge(patient);
  }

  async update(
    id: string,
    updatePatientDto: UpdatePatientDto,
  ): Promise<Patient> {
    const patient = await this.findOne(id);

    // Verificar si el nuevo documento ya existe (si se está cambiando)
    if (
      updatePatientDto.documentNumber &&
      updatePatientDto.documentNumber !== patient.documentNumber
    ) {
      const existingPatient = await this.patientsRepository.findOne({
        where: { documentNumber: updatePatientDto.documentNumber },
      });

      if (existingPatient) {
        throw new ConflictException('Document number already exists');
      }
    }

    Object.assign(patient, updatePatientDto);
    return this.patientsRepository.save(patient);
  }

  async remove(id: string): Promise<void> {
    const patient = await this.findOne(id);
    patient.isActive = false;
    await this.patientsRepository.save(patient);
  }

  async searchPatients(query: string): Promise<Patient[]> {
    const patients = await this.patientsRepository
      .createQueryBuilder('patient')
      .where('patient.isActive = :isActive', { isActive: true })
      .andWhere(
        '(patient.firstName ILIKE :query OR patient.lastName ILIKE :query OR CONCAT(patient.firstName, \' \', patient.lastName) ILIKE :query OR patient.documentNumber ILIKE :query OR patient.email ILIKE :query)',
        { query: `%${query}%` },
      )
      .orderBy('patient.createdAt', 'DESC')
      .getMany();
    return patients.map(p => this.withAge(p));
  }

  async getPatientRecord(id: string) {
    const patient = await this.findOne(id);
    
    const orders = await this.ordersRepository.find({
      where: { patientId: id },
      relations: ['orderExams', 'orderExams.examType', 'createdBy'],
      order: { createdAt: 'DESC' },
    });

    const results = await this.resultsRepository.find({
      where: { patientId: id },
      relations: ['examType', 'processedBy'],
      order: { createdAt: 'DESC' },
    });

    return {
      patient,
      orders,
      results,
    };
  }
}
