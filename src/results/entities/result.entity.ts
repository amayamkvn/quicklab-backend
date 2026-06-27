import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Patient } from '../../patients/entities/patient.entity';
import { Order } from '../../orders/entities/order.entity';
import { ExamType } from '../../exam-types/entities/exam-type.entity';
import { User } from '../../users/entities/user.entity';

export enum ResultStatus {
  PENDING = 'pending',
  PENDING_SAMPLE = 'pending_sample',
  IN_PROCESS = 'in_process',
  RESAMPLE = 'resample',
  COMPLETED = 'completed',
  DELIVERED = 'delivered',
}

@Entity('results')
export class Result {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  patientId: string;

  @Column({ type: 'uuid' })
  orderId: string;

  @Column({ type: 'uuid' })
  examTypeId: string; // Relación con ExamType en lugar de Exam

  @Column({ type: 'uuid', nullable: true })
  processedById: string;

  @Column({
    type: 'enum',
    enum: ResultStatus,
    default: ResultStatus.PENDING,
  })
  status: ResultStatus;

  @Column({ type: 'json', nullable: true })
  results: any; // Resultados del examen en formato JSON

  @Column({ type: 'text', nullable: true })
  observations: string; // Observaciones del técnico

  @Column({ type: 'varchar', length: 255, nullable: true })
  pdfPath: string; // Ruta del archivo PDF generado

  @Column({ type: 'boolean', default: false })
  isDelivered: boolean;

  @Column({ type: 'timestamp', nullable: true })
  deliveredAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  processedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relaciones
  @ManyToOne(() => Patient)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @ManyToOne(() => ExamType)
  @JoinColumn({ name: 'examTypeId' })
  examType: ExamType;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'processedById' })
  processedBy: User;
}
