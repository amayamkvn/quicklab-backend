import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderExam } from './entities/order-exam.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Result, ResultStatus } from '../results/entities/result.entity';
import { ExamTypesService } from '../exam-types/exam-types.service';
import { Patient } from '../patients/entities/patient.entity';
import { User } from '../users/entities/user.entity';
import { ExamType } from '../exam-types/entities/exam-type.entity';
import { ExamCategory } from '../exam-categories/entities/exam-category.entity';
import { PatientsService } from '../patients/patients.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderExam)
    private orderExamsRepository: Repository<OrderExam>,
    @InjectRepository(Result)
    private resultsRepository: Repository<Result>,
    @InjectRepository(Patient)
    private patientsRepository: Repository<Patient>,
    private patientsService: PatientsService,
    private examTypesService: ExamTypesService,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(ExamType)
    private examTypesRepository: Repository<ExamType>,
    @InjectRepository(ExamCategory)
    private examCategoriesRepository: Repository<ExamCategory>,
  ) {}

  async getDashboardStats(): Promise<{
    totalOrders: number;
    ordersToday: number;
    pendingOrders: number;
    totalPatients: number;
    newPatientsToday: number;
    pendingResults: number;
    totalUsers: number;
    totalExamTypes: number;
    totalCategories: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      ordersToday,
      pendingOrders,
      totalPatients,
      newPatientsToday,
      pendingResults,
      totalUsers,
      totalExamTypes,
      totalCategories,
    ] = await Promise.all([
      this.ordersRepository.count(),
      this.ordersRepository.count({ where: { createdAt: MoreThanOrEqual(today) } }),
      this.ordersRepository.count({ where: { status: OrderStatus.PENDING } }),
      this.patientsRepository.count({ where: { isActive: true } }),
      this.patientsRepository.count({ where: { isActive: true, createdAt: MoreThanOrEqual(today) } }),
      this.resultsRepository.count({ where: { status: ResultStatus.PENDING } }),
      this.usersRepository.count({ where: { isActive: true } }),
      this.examTypesRepository.count({ where: { isActive: true } }),
      this.examCategoriesRepository.count({ where: { isActive: true } }),
    ]);

    return { totalOrders, ordersToday, pendingOrders, totalPatients, newPatientsToday, pendingResults, totalUsers, totalExamTypes, totalCategories };
  }


  async create(createOrderDto: CreateOrderDto, userId: string): Promise<Order> {
    // Verificar que el paciente existe
    await this.patientsService.findOne(createOrderDto.patientId);

    // Generar número de orden único
    const orderNumber = await this.generateOrderNumber();

    // Calcular el total
    let totalAmount = 0;
    for (const examDto of createOrderDto.exams) {
      const examType = await this.examTypesService.findOne(examDto.examTypeId);
      totalAmount += Number(examType.price);
    }

    // Crear la orden
    const order = this.ordersRepository.create({
      ...createOrderDto,
      orderNumber,
      totalAmount,
      createdById: userId,
    });

    const savedOrder = await this.ordersRepository.save(order);

    // Crear los exámenes de la orden y sus resultados vacíos (pendientes)
    const orderExams: OrderExam[] = [];
    const results: Result[] = [];
    
    for (const examDto of createOrderDto.exams) {
      const examType = await this.examTypesService.findOne(examDto.examTypeId);
      
      const orderExam = this.orderExamsRepository.create({
        orderId: savedOrder.id,
        examTypeId: examDto.examTypeId,
        price: examType.price,
        notes: examDto.notes,
      });
      orderExams.push(orderExam);

      const result = this.resultsRepository.create({
        patientId: savedOrder.patientId,
        orderId: savedOrder.id,
        examTypeId: examDto.examTypeId,
        status: ResultStatus.PENDING,
      });
      results.push(result);
    }

    await this.orderExamsRepository.save(orderExams);
    await this.resultsRepository.save(results);

    return this.findOne(savedOrder.id);
  }

  async findAll(search?: string): Promise<Order[]> {
    const queryBuilder = this.ordersRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.patient', 'patient')
      .leftJoinAndSelect('order.createdBy', 'createdBy')
      .leftJoinAndSelect('order.orderExams', 'orderExams')
      .leftJoinAndSelect('orderExams.examType', 'examType')
      .orderBy('order.createdAt', 'DESC');

    if (search) {
      queryBuilder.andWhere(
        '(patient.firstName ILIKE :search OR patient.lastName ILIKE :search OR CONCAT(patient.firstName, \' \', patient.lastName) ILIKE :search OR patient.documentNumber ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const orders = await queryBuilder.getMany();
    
    // Fallback manual deduplication just in case
    const uniqueOrdersMap = new Map<string, Order>();
    orders.forEach(order => {
      if (!uniqueOrdersMap.has(order.id)) {
        uniqueOrdersMap.set(order.id, order);
      }
    });

    return Array.from(uniqueOrdersMap.values());
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: [
        'patient',
        'createdBy',
        'orderExams',
        'orderExams.examType',
      ],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async findByPatient(patientId: string): Promise<Order[]> {
    const queryBuilder = this.ordersRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.patient', 'patient')
      .leftJoinAndSelect('order.createdBy', 'createdBy')
      .leftJoinAndSelect('order.orderExams', 'orderExams')
      .leftJoinAndSelect('orderExams.examType', 'examType')
      .where('order.patientId = :patientId', { patientId })
      .orderBy('order.createdAt', 'DESC');

    const orders = await queryBuilder.getMany();
    
    const uniqueOrdersMap = new Map<string, Order>();
    orders.forEach(order => {
      if (!uniqueOrdersMap.has(order.id)) {
        uniqueOrdersMap.set(order.id, order);
      }
    });

    return Array.from(uniqueOrdersMap.values());
  }

  async findByStatus(status: OrderStatus): Promise<Order[]> {
    const queryBuilder = this.ordersRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.patient', 'patient')
      .leftJoinAndSelect('order.createdBy', 'createdBy')
      .leftJoinAndSelect('order.orderExams', 'orderExams')
      .leftJoinAndSelect('orderExams.examType', 'examType')
      .where('order.status = :status', { status })
      .orderBy('order.createdAt', 'DESC');

    const orders = await queryBuilder.getMany();
    
    const uniqueOrdersMap = new Map<string, Order>();
    orders.forEach(order => {
      if (!uniqueOrdersMap.has(order.id)) {
        uniqueOrdersMap.set(order.id, order);
      }
    });

    return Array.from(uniqueOrdersMap.values());
  }

  async update(id: string, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = await this.findOne(id);

    // Si se marca como completada, establecer fecha
    if (updateOrderDto.status === OrderStatus.COMPLETED && !order.completedAt) {
      updateOrderDto.completedAt = new Date();
    }

    Object.assign(order, updateOrderDto);
    await this.ordersRepository.save(order);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const order = await this.findOne(id);
    await this.ordersRepository.remove(order);
  }

  private async generateOrderNumber(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    const prefix = `ORD-${year}${month}${day}-`;

    // Buscar el último número de orden del día
    const lastOrder = await this.ordersRepository
      .createQueryBuilder('order')
      .where('order.orderNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('order.orderNumber', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastOrder) {
      const lastSequence = parseInt(lastOrder.orderNumber.split('-')[2]);
      sequence = lastSequence + 1;
    }

    return `${prefix}${String(sequence).padStart(4, '0')}`;
  }
}
