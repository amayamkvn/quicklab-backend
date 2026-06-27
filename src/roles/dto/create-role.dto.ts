import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsArray,
  IsEnum,
  Length,
} from 'class-validator';
import { Permission } from '../entities/role.entity';

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 50)
  name: string; // Nombre del rol (admin, doctor, recepcionista)

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @IsEnum(Permission, { each: true })
  permissions: Permission[]; // Array de permisos

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
