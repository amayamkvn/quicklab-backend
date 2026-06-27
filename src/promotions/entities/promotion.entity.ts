import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum PromotionType {
  PERCENTAGE = 'porcentaje', // Descuento por porcentaje
  FIXED_AMOUNT = 'fijo', // Descuento por monto fijo
}

@Entity('promotions')
export class Promotion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: PromotionType,
  })
  type: PromotionType;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  discountPercentage: number; // Para descuentos porcentuales (0-100)

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discountAmount: number; // Para descuentos de monto fijo

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
