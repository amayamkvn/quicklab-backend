import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ExamCategory } from '../../exam-categories/entities/exam-category.entity';

@Entity('exam_types')
export class ExamType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 10, unique: true })
  code: string; // Código único del examen (ej: HEM001, BIO002)

  @Column({ type: 'varchar', length: 255 })
  name: string; // Nombre del examen

  @Column({ type: 'text', nullable: true })
  description: string; // Descripción detallada

  @Column({ type: 'uuid' })
  categoryId: string; // FK → exam_categories

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number; // Precio del examen

  @Column({ type: 'varchar', length: 50, nullable: true })
  sample: string; // Tipo de muestra (sangre, orina, etc.)

  @Column({ type: 'text', nullable: true })
  normalValues: string; // Valores normales de referencia (paciente sano)

  @Column({ type: 'varchar', length: 50, nullable: true })
  unit: string; // Unidad de medida (ej: mg/dL, g/L)

  @Column({ type: 'boolean', default: true })
  isActive: boolean; // Si está activo para realizar

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relaciones
  @ManyToOne(() => ExamCategory, (category) => category.examTypes)
  @JoinColumn({ name: 'categoryId' })
  category: ExamCategory;

  @OneToMany('OrderExam', 'examType')
  orderExams: any[];

  @OneToMany('Result', 'examType')
  results: any[];
}
