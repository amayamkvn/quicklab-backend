import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Patient } from '../../patients/entities/patient.entity';
import { User } from '../../users/entities/user.entity';
import { Invoice } from '../../billing/entities/invoice.entity';
import { Promotion } from '../../promotions/entities/promotion.entity';
import { OrderExam } from './order-exam.entity';

export enum OrderStatus {
  PENDING = 'pending', // Pendiente
  IN_PROGRESS = 'in_progress', // En proceso (doctor trabajando)
  COMPLETED = 'completed', // Completada
  CANCELLED = 'cancelled', // Cancelada
}

export enum PaymentStatus {
  UNPAID = 'unpaid', // No ha pagado nada
  PARTIAL = 'partial', // Pagó 50%
  PAID = 'paid', // Pagó 100% → Genera factura
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  orderNumber: string; // Número de orden auto-generado

  @Column({ type: 'uuid' })
  patientId: string;

  @Column({ type: 'uuid' })
  createdById: string;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Column({ type: 'text', nullable: true })
  observations: string; // Observaciones del médico o paciente

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountAmount: number; // Descuento aplicado (de promoción)

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  amountPaid: number; // Monto pagado hasta ahora

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  cashAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  cardAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  transferAmount: number;

  @Column({ type: 'uuid', nullable: true })
  promotionId: string; // Promoción aplicada (opcional)

  @Column({ type: 'date', nullable: true })
  completedAt: Date; // Fecha de finalización

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relaciones
  @ManyToOne(() => Patient, (patient) => patient.orders)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @ManyToOne(() => User, (user) => user.ordersCreated)
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @ManyToOne(() => Promotion, { nullable: true })
  @JoinColumn({ name: 'promotionId' })
  promotion: Promotion;

  @OneToMany(() => OrderExam, (orderExam) => orderExam.order, { cascade: true })
  orderExams: OrderExam[];

  @OneToMany(() => Invoice, (invoice) => invoice.order)
  invoices: Invoice[];
}
