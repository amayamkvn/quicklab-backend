import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { ExamType } from '../../exam-types/entities/exam-type.entity';

@Entity('order_exams')
export class OrderExam {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  orderId: string;

  @Column({ type: 'uuid' })
  examTypeId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number; // Precio al momento de la orden (puede diferir del precio actual)

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ type: 'text', nullable: true })
  notes: string; // Notas específicas para este examen en esta orden

  // Relaciones
  @ManyToOne(() => Order, (order) => order.orderExams, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @ManyToOne(() => ExamType, (examType) => examType.orderExams)
  @JoinColumn({ name: 'examTypeId' })
  examType: ExamType;
}
