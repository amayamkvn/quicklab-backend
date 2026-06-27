import { SetMetadata } from '@nestjs/common';
import { Permission } from '../../roles/entities/role.entity';

export const ROLES_KEY = 'roles';

// Decorador para roles — acepta nombres de rol como strings
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

// Decorador para permisos granulares
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata('permissions', permissions);
