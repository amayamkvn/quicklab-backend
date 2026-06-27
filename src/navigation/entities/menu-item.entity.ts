import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Tree,
  TreeParent,
  TreeChildren,
} from 'typeorm';
import { Permission } from '../../roles/entities/role.entity';

@Entity('menu_items')
@Tree('materialized-path')
export class MenuItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  title: string; // Texto del menú

  @Column({ type: 'varchar', length: 200, nullable: true })
  routerLink: string; // Ruta de Angular

  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string; // Clase del icono

  @Column({ type: 'int', default: 0 })
  order: number; // Orden de aparición

  @Column({ type: 'boolean', default: true })
  isVisible: boolean;

  // Permisos requeridos para ver este item
  @Column({
    type: 'simple-array',
    nullable: true,
  })
  requiredPermissions: Permission[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Tree structure
  @TreeParent()
  parent: MenuItem;

  @TreeChildren()
  children: MenuItem[];
}
