import { Controller, Post, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Role, Permission } from '../roles/entities/role.entity';
import { User } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';

@ApiTags('Database')
@Controller('database')
export class DatabaseController {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) { }

  @Get('verify-tables')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verificar tablas en la base de datos',
  })
  async verifyTables() {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const tables = await this.dataSource.query(`
        SELECT 
          schemaname,
          tablename,
          tableowner
        FROM pg_tables 
        WHERE schemaname = 'public'
        ORDER BY tablename;
      `);

      const counts = {
        roles: 0,
        users: 0,
        patients: 0,
        orders: 0,
        exam_types: 0,
        exam_categories: 0,
      };

      try {
        const rolesCount = await this.dataSource.query(
          'SELECT COUNT(*) as count FROM roles',
        );
        counts.roles = parseInt(rolesCount[0].count);
      } catch { }

      try {
        const usersCount = await this.dataSource.query(
          'SELECT COUNT(*) as count FROM users',
        );
        counts.users = parseInt(usersCount[0].count);
      } catch { }

      try {
        const patientsCount = await this.dataSource.query(
          'SELECT COUNT(*) as count FROM patients',
        );
        counts.patients = parseInt(patientsCount[0].count);
      } catch { }

      const dbInfo = await this.dataSource.query(
        'SELECT current_database() as database, current_schema() as schema, version()',
      );

      return {
        success: true,
        database: dbInfo[0].database,
        schema: dbInfo[0].schema,
        postgresVersion: dbInfo[0].version,
        totalTables: tables.length,
        tables: tables,
        recordCounts: counts,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Error desconocido';
      return {
        success: false,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      };
    }
  }

  @Post('seed/admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Crear usuario administrador con todos los permisos',
  })
  async seedAdmin() {
    const results = {
      roleCreated: false,
      roleUpdated: false,
      userCreated: false,
      userUpdated: false,
      message: '',
      credentials: {
        email: 'admin@laboratorimc.com',
        password: 'Admin123!',
      },
    };

    // 1. Verificar si ya existe el rol de administrador
    let adminRole = await this.roleRepository.findOne({
      where: { name: 'admin' },
    });

    if (!adminRole) {
      adminRole = this.roleRepository.create({
        name: 'admin',
        description: 'Acceso completo al sistema con todos los permisos',
        isActive: true,
        permissions: Object.values(Permission),
      });

      adminRole = await this.roleRepository.save(adminRole);
      results.roleCreated = true;
    } else {
      adminRole.permissions = Object.values(Permission);
      await this.roleRepository.save(adminRole);
      results.roleUpdated = true;
    }

    // 2. Verificar si ya existe el usuario administrador
    const adminEmail = 'admin@laboratorimc.com';
    let adminUser = await this.userRepository.findOne({
      where: { email: adminEmail },
    });

    if (!adminUser) {
      const defaultPassword = 'Admin123!';
      const hashedPassword = await bcrypt.hash(defaultPassword, 10);

      adminUser = this.userRepository.create({
        firstName: 'Administrador',
        lastName: 'Sistema',
        email: adminEmail,
        password: hashedPassword,
        phone: '0000000000',
        roleId: adminRole.id,
        isActive: true,
      });

      await this.userRepository.save(adminUser);
      results.userCreated = true;
      results.message =
        'Usuario administrador creado exitosamente. Por favor cambia la contraseña después del primer login.';
    } else {
      if (adminUser.roleId !== adminRole.id) {
        adminUser.roleId = adminRole.id;
        await this.userRepository.save(adminUser);
        results.userUpdated = true;
        results.message =
          'Usuario administrador actualizado con el rol correcto.';
      } else {
        results.message =
          'Usuario administrador ya existe y está configurado correctamente.';
      }
    }

    return {
      success: true,
      data: results,
      timestamp: new Date().toISOString(),
    };
  }
}
