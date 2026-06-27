import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

/**
 * Permisos granulares del sistema
 */
export enum Permission {
  // Módulo: Usuarios
  MANAGE_USERS = 'MANAGE_USERS',

  // Módulo: Pacientes
  MANAGE_PATIENTS = 'MANAGE_PATIENTS',

  // Módulo: Ordenes
  MANAGE_ORDERS = 'MANAGE_ORDERS',

  // Módulo: Tipos de Examen
  MANAGE_EXAM_TYPES = 'MANAGE_EXAM_TYPES',

  // Módulo: Categorías de Examen
  MANAGE_EXAM_CATEGORIES = 'MANAGE_EXAM_CATEGORIES',

  // Módulo: Resultados
  MANAGE_RESULTS = 'MANAGE_RESULTS',

  // Módulo: Facturación
  MANAGE_BILLING = 'MANAGE_BILLING',

  // Módulo: Promociones
  MANAGE_PROMOTIONS = 'MANAGE_PROMOTIONS',

  // Módulo: Navegación (menús)
  MANAGE_NAVIGATION = 'MANAGE_NAVIGATION',

  // Módulo: Reportes
  VIEW_REPORTS = 'VIEW_REPORTS',

  // Módulo: Dashboard
  VIEW_DASHBOARD = 'VIEW_DASHBOARD',
}

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  name: string; // admin, doctor, recepcionista

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'simple-array',
    nullable: true,
  })
  permissions: Permission[]; // Array de permisos

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relaciones
  @OneToMany('User', 'roleEntity')
  users: any[];
}
