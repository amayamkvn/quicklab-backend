import { Permission } from '../../roles/entities/role.entity';

export interface AuthUser {
  id: string;
  email: string;
  role: string; // Nombre del rol (admin, doctor, recepcionista)
  permissions: Permission[];
  firstName: string;
  lastName: string;
}

export interface AuthRequest {
  user: AuthUser;
}
