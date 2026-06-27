import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, Permission } from './entities/role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) { }

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const existingRole = await this.roleRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existingRole) {
      throw new ConflictException(`El rol '${createRoleDto.name}' ya existe`);
    }

    const role = this.roleRepository.create(createRoleDto);
    return await this.roleRepository.save(role);
  }

  async findAll(): Promise<Role[]> {
    return await this.roleRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findActive(): Promise<Role[]> {
    return await this.roleRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException(`Rol con ID '${id}' no encontrado`);
    }

    return role;
  }

  async findByName(name: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { name },
    });

    if (!role) {
      throw new NotFoundException(`Rol '${name}' no encontrado`);
    }

    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);

    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: updateRoleDto.name },
      });

      if (existingRole) {
        throw new ConflictException(`El rol '${updateRoleDto.name}' ya existe`);
      }
    }

    Object.assign(role, updateRoleDto);
    return await this.roleRepository.save(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.findOne(id);
    await this.roleRepository.remove(role);
  }

  getPermissions(): Permission[] {
    return Object.values(Permission);
  }

  async hasPermission(
    roleId: string,
    permission: Permission,
  ): Promise<boolean> {
    const role = await this.roleRepository.findOne({
      where: { id: roleId, isActive: true },
    });

    return role ? role.permissions.includes(permission) : false;
  }

  async initializeSystemRoles(): Promise<void> {
    const systemRoles = [
      {
        name: 'admin',
        description: 'Acceso total al sistema',
        permissions: Object.values(Permission),
      },
      {
        name: 'doctor',
        description: 'Procesamiento de exámenes y resultados',
        permissions: [
          Permission.MANAGE_PATIENTS,
          Permission.MANAGE_ORDERS,
          Permission.MANAGE_EXAM_TYPES,
          Permission.MANAGE_EXAM_CATEGORIES,
          Permission.MANAGE_RESULTS,
          Permission.VIEW_DASHBOARD,
        ],
      },
      {
        name: 'recepcionista',
        description: 'Registro de pacientes y creación de ordenes',
        permissions: [
          Permission.MANAGE_PATIENTS,
          Permission.MANAGE_ORDERS,
          Permission.MANAGE_BILLING,
          Permission.MANAGE_PROMOTIONS,
          Permission.VIEW_DASHBOARD,
        ],
      },
    ];

    for (const roleData of systemRoles) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: roleData.name },
      });

      if (!existingRole) {
        const role = this.roleRepository.create(roleData);
        await this.roleRepository.save(role);
      }
    }
  }
}
