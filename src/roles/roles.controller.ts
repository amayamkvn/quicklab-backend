import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permission } from './entities/role.entity';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) { }

  @Post()
  @Roles('admin', 'doctor')
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  @Roles('admin', 'doctor')
  findAll() {
    return this.rolesService.findAll();
  }

  @Get('active')
  @Roles('admin', 'doctor')
  findActive() {
    return this.rolesService.findActive();
  }

  @Get('permissions')
  @Roles('admin', 'doctor')
  getPermissions() {
    return {
      permissions: this.rolesService.getPermissions(),
      count: Object.keys(Permission).length,
    };
  }

  @Get(':id')
  @Roles('admin', 'doctor')
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Get('name/:name')
  @Roles('admin', 'doctor')
  findByName(@Param('name') name: string) {
    return this.rolesService.findByName(name);
  }

  @Patch(':id')
  @Roles('admin', 'doctor')
  update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.rolesService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @Roles('admin', 'doctor')
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }

  @Post('check-permission/:roleId/:permission')
  @Roles('admin', 'doctor')
  checkPermission(
    @Param('roleId') roleId: string,
    @Param('permission') permission: Permission,
  ) {
    return this.rolesService.hasPermission(roleId, permission);
  }

  @Post('initialize-system-roles')
  @Roles('admin', 'doctor')
  initializeSystemRoles() {
    return this.rolesService.initializeSystemRoles();
  }
}
