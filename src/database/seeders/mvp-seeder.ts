import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role, Permission } from '../../roles/entities/role.entity';
import { User } from '../../users/entities/user.entity';
import { MenuItem } from '../../navigation/entities/menu-item.entity';
import { Patient, Gender } from '../../patients/entities/patient.entity';
import { ExamCategory } from '../../exam-categories/entities/exam-category.entity';
import { ExamType } from '../../exam-types/entities/exam-type.entity';

export class MvpSeeder {
    constructor(private dataSource: DataSource) { }

    async run(): Promise<void> {
        console.log('🌱 Ejecutando seed de MVP...\n');

        try {
            const roleRepo = this.dataSource.getRepository(Role);
            const userRepo = this.dataSource.getRepository(User);

            // 1. Roles del MVP
            const rolesConfig = [
                {
                    name: 'admin',
                    description: 'Acceso total al sistema',
                    permissions: Object.values(Permission),
                },
                {
                    name: 'doctor',
                    description: 'Acceso total al sistema - Procesamiento de exámenes y resultados',
                    permissions: Object.values(Permission),
                },
                {
                    name: 'recepcionista',
                    description: 'Registro de pacientes, creación de ordenes y expedientes',
                    permissions: [
                        Permission.VIEW_DASHBOARD,
                        Permission.MANAGE_PATIENTS,
                        Permission.MANAGE_ORDERS,
                        Permission.MANAGE_RESULTS,  // Para ver expedientes/resultados por paciente
                        Permission.MANAGE_BILLING,  // Para facturación de ordenes
                    ],
                },
            ];

            const savedRoles: Record<string, Role> = {};

            for (const roleData of rolesConfig) {
                let role = await roleRepo.findOne({ where: { name: roleData.name } });
                if (!role) {
                    role = roleRepo.create(roleData);
                    await roleRepo.save(role);
                    console.log(`✅ Rol creado: ${role.name}`);
                } else {
                    role.permissions = roleData.permissions;
                    await roleRepo.save(role);
                    console.log(`🔄 Rol actualizado: ${role.name}`);
                }
                savedRoles[role.name] = role;
            }

            // 2. Usuario Admin (Aida Martinez)
            const adminEmail = 'aida@lab.com';
            let adminUser = await userRepo.findOne({ where: { email: adminEmail } });

            if (!adminUser) {
                const hashedPassword = await bcrypt.hash('Admin123', 10);
                adminUser = userRepo.create({
                    firstName: 'Aida',
                    lastName: 'Martinez',
                    email: adminEmail,
                    password: hashedPassword,
                    phone: '99921206',
                    isActive: true,
                    roleId: savedRoles['admin'].id,
                });
                await userRepo.save(adminUser);
                console.log(`\n✅ Usuario Admin creado: ${adminEmail} / Admin123`);
            }

            // 8. Menu Items
            console.log('\n📋 Seeding menu items...');
            await this.seedMenuItems();

            console.log('\n✅ Seed de MVP completado exitosamente\n');
        } catch (error) {
            console.error('❌ Error ejecutando seed de MVP:', error);
            throw error;
        }
    }

    private async seedMenuItems(): Promise<void> {
        const menuRepo = this.dataSource.getTreeRepository(MenuItem);

        const menuItemsConfig = [
            {
                title: 'Inicio',
                routerLink: '/app/home',
                icon: 'pi pi-home',
                order: 1,
                isVisible: true,
                requiredPermissions: [Permission.VIEW_DASHBOARD],
            },
            {
                title: 'Pacientes',
                routerLink: '/app/patients',
                icon: 'pi pi-users',
                order: 2,
                isVisible: true,
                requiredPermissions: [Permission.MANAGE_PATIENTS],
            },
            {
                title: 'Ordenes',
                routerLink: '/app/orders',
                icon: 'pi pi-file-o',
                order: 3,
                isVisible: true,
                requiredPermissions: [Permission.MANAGE_ORDERS],
            },
            {
                title: 'Resultados',
                routerLink: '/app/results',
                icon: 'pi pi-chart-bar',
                order: 4,
                isVisible: true,
                requiredPermissions: [Permission.MANAGE_RESULTS],
            },
            {
                title: 'Expediente',
                routerLink: '/app/records',
                icon: 'pi pi-folder-open',
                order: 5,
                isVisible: true,
                requiredPermissions: [Permission.MANAGE_RESULTS],
            },
            {
                title: 'Catálogos',
                routerLink: '/app/catalogs',
                icon: 'pi pi-cog',
                order: 6,
                isVisible: true,
                requiredPermissions: [Permission.MANAGE_EXAM_TYPES],
            },
            {
                title: 'Usuarios',
                routerLink: '/app/users',
                icon: 'pi pi-user-edit',
                order: 7,
                isVisible: true,
                requiredPermissions: [Permission.MANAGE_USERS],
            },
            {
                title: 'Cierre de Caja',
                routerLink: '/app/cash-closing',
                icon: 'pi pi-wallet',
                order: 8,
                isVisible: true,
                requiredPermissions: [Permission.VIEW_REPORTS],
            },
        ];

        for (const itemData of menuItemsConfig) {
            const existing = await menuRepo.findOne({
                where: { routerLink: itemData.routerLink },
            });

            if (!existing) {
                const menuItem = menuRepo.create(itemData);
                await menuRepo.save(menuItem);
                console.log(`  ✅ Menu item creado: ${itemData.title}`);
            } else {
                existing.title = itemData.title;
                existing.icon = itemData.icon;
                existing.order = itemData.order;
                existing.isVisible = itemData.isVisible;
                existing.requiredPermissions = itemData.requiredPermissions;
                await menuRepo.save(existing);
                console.log(`  🔄 Menu item actualizado: ${itemData.title}`);
            }
        }
    }
}
