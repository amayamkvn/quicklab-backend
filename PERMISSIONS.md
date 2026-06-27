# 🔐 Sistema de Permisos por Módulos

## 📋 Descripción

Este sistema de permisos está basado en **módulos funcionales** en lugar de acciones granulares. Cada permiso de módulo otorga acceso completo a todas las operaciones de ese módulo.

## 🎯 Permisos Disponibles

| Permiso | Módulo | Descripción |
|---------|--------|-------------|
| `MANAGE_USERS` | Usuarios | Gestión completa de usuarios del sistema |
| `MANAGE_PATIENTS` | Pacientes | Gestión completa de pacientes |
| `MANAGE_ORDERS` | Ordenes | Gestión completa de ordenes de laboratorio |
| `MANAGE_EXAM_TYPES` | Tipos de Examen | Gestión del catálogo de exámenes |
| `MANAGE_EXAMS` | Exámenes | Gestión de exámenes asignados |
| `MANAGE_RESULTS` | Resultados | Carga y gestión de resultados |
| `MANAGE_BILLING` | Facturación | Gestión de facturas y pagos |
| `MANAGE_MEDICAL_RECORDS` | Expedientes | Gestión de historiales médicos |
| `MANAGE_PROMOTIONS` | Promociones | Gestión de promociones y descuentos |
| `MANAGE_NAVIGATION` | Navegación | Configuración de menús |
| `VIEW_REPORTS` | Reportes | Acceso a reportes y analytics |
| `VIEW_DASHBOARD` | Dashboard | Acceso al dashboard principal |
| `VIEW_NOTIFICATIONS` | Notificaciones | Ver notificaciones |

## 🚀 Uso de Scripts SQL

### 1. Configurar Permisos del Administrador

Ejecuta este script en pgAdmin para actualizar los permisos del usuario administrador:

```sql
-- Archivo: scripts/setup-admin-permissions.sql
```

Este script:
- ✅ Actualiza el rol ADMIN con todos los permisos
- ✅ Asigna el rol ADMIN al usuario admin@laboratorimc.com
- ✅ Muestra la configuración actual

### 2. Gestión Completa de Roles

Para crear roles de diferentes departamentos:

```sql
-- Archivo: scripts/manage-roles-permissions.sql
```

Este script incluye:
- 👨‍💼 Rol de Administrador (todos los permisos)
- 👩‍💼 Rol de Recepcionista (pacientes, ordenes, facturación)
- 🔬 Rol de Técnico de Laboratorio (exámenes, resultados)
- 👨‍⚕️ Rol de Médico (expedientes, resultados, reportes)
- 💰 Rol de Contador (facturación, promociones, reportes)

## 📝 Ejemplos de Uso

### Asignar rol a un usuario

```sql
UPDATE users 
SET "roleId" = (SELECT id FROM roles WHERE name = 'RECEPTIONIST')
WHERE email = 'recepcionista@laboratorimc.com';
```

### Ver usuarios con sus permisos

```sql
SELECT 
  u.email,
  u."firstName" || ' ' || u."lastName" as nombre,
  r."displayName" as rol,
  r.permissions
FROM users u
LEFT JOIN roles r ON u."roleId" = r.id;
```

### Crear un rol personalizado

```sql
INSERT INTO roles (id, name, "displayName", description, permissions, "isActive", priority, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'CUSTOM_ROLE',
  'Rol Personalizado',
  'Descripción del rol',
  'MANAGE_PATIENTS,MANAGE_ORDERS,VIEW_DASHBOARD',
  true,
  60,
  NOW(),
  NOW()
);
```

## 🔄 Migración Automática

Si prefieres usar seeders (se ejecutan automáticamente al iniciar el backend):

El archivo `src/database/seeders/admin-seeder.ts` se ejecuta en cada inicio y:
- ✅ Crea el rol ADMIN si no existe
- ✅ Actualiza los permisos del ADMIN con todos los permisos disponibles
- ✅ Crea el usuario admin@laboratorimc.com si no existe
- ✅ Asegura que el admin tenga el rol correcto

**Credenciales por defecto:**
- 📧 Email: `admin@laboratorimc.com`
- 🔑 Password: `Admin123!`

## 🏗️ Estructura de Código

### Backend

```typescript
// Importar permisos y módulos
import { Permission, Module, getAllPermissions } from './roles/entities/role.entity';

// Obtener todos los permisos
const allPerms = getAllPermissions();

// Obtener permisos de un módulo específico
const userPerms = getModulePermissions(Module.USERS);

// Obtener permisos de múltiples módulos
const multiPerms = getAllModulePermissions([Module.PATIENTS, Module.ORDERS]);
```

### Frontend

```typescript
// Verificar si el usuario tiene permiso
if (user.permissions.includes(Permission.MANAGE_PATIENTS)) {
  // Mostrar opción de gestión de pacientes
}
```

## ⚙️ Configuración de Roles Recomendada

### 👨‍💼 Administrador
- Todos los permisos del sistema
- Gestión completa

### 👩‍💼 Recepcionista
- `MANAGE_PATIENTS` - Registro de pacientes
- `MANAGE_ORDERS` - Creación de ordenes
- `MANAGE_BILLING` - Facturación y cobros
- `VIEW_DASHBOARD` - Vista general

### 🔬 Técnico de Laboratorio
- `MANAGE_EXAMS` - Procesar exámenes
- `MANAGE_RESULTS` - Cargar resultados
- `MANAGE_EXAM_TYPES` - Actualizar catálogo
- `VIEW_DASHBOARD` - Vista de trabajo

### 👨‍⚕️ Médico
- `MANAGE_MEDICAL_RECORDS` - Expedientes médicos
- `MANAGE_RESULTS` - Validar resultados
- `VIEW_REPORTS` - Ver reportes
- `VIEW_DASHBOARD` - Vista general

### 💰 Contador
- `MANAGE_BILLING` - Gestión financiera
- `MANAGE_PROMOTIONS` - Promociones y descuentos
- `VIEW_REPORTS` - Reportes financieros
- `VIEW_DASHBOARD` - Métricas

## 🔒 Seguridad

1. **El rol ADMIN es de sistema** (`isSystem = true`) y no debe eliminarse
2. **Los permisos se validan en el backend** mediante guards y decorators
3. **El frontend oculta opciones** según permisos, pero la validación real es en el backend
4. **Las contraseñas se hashean** con bcrypt (10 rounds)

## 📚 Recursos Adicionales

- **Seeders**: `src/database/seeders/admin-seeder.ts`
- **Entidades**: `src/roles/entities/role.entity.ts`
- **Guards**: `src/auth/guards/jwt-auth.guard.ts`
- **Scripts SQL**: `scripts/manage-roles-permissions.sql`

## 🆘 Troubleshooting

### El usuario admin no puede acceder
```sql
-- Verificar rol
SELECT * FROM users WHERE email = 'admin@laboratorimc.com';

-- Forzar asignación de rol ADMIN
UPDATE users 
SET "roleId" = (SELECT id FROM roles WHERE name = 'ADMIN')
WHERE email = 'admin@laboratorimc.com';
```

### Agregar un nuevo permiso al sistema
1. Agregar al enum `Permission` en `role.entity.ts`
2. Agregar al `MODULE_PERMISSIONS` correspondiente
3. Reiniciar el backend (el seeder actualizará automáticamente)

### Reset completo de permisos
```sql
-- Ejecutar el script completo
\i scripts/manage-roles-permissions.sql
```
