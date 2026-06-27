# Guía de Configuración - Base de Datos PostgreSQL Local

## 📋 Configuración Completada

Ya se han realizado los siguientes cambios en el backend:

### 1. ✅ Archivo `.env` Actualizado
- **DB_HOST**: `localhost` (cambiado desde 35.188.191.93)
- **DB_DATABASE**: `project_lab_db` (nombre estándar)
- **DB_PORT**: `5432` (puerto por defecto de PostgreSQL)
- **DB_USERNAME**: `postgres`
- **DB_PASSWORD**: `ProjectLab17*`

### 2. ✅ Configuración de TypeORM
El sistema ya está configurado para:
- Detectar automáticamente si es local (sin SSL)
- Usar SSL solo para conexiones remotas
- `synchronize: true` para desarrollo (crea/actualiza tablas automáticamente)

## 🚀 Pasos Para Iniciar

### Paso 1: Verificar PostgreSQL Local
Asegúrate de que PostgreSQL esté instalado y corriendo en tu máquina:

```bash
# Verificar versión
psql --version

# Verificar servicio (Windows)
Get-Service -Name postgresql*
```

### Paso 2: Crear la Base de Datos

**Opción A - Usando pgAdmin:**
1. Abre pgAdmin
2. Conecta al servidor localhost
3. Click derecho en "Databases" > "Create" > "Database"
4. Nombre: `project_lab_db`
5. Owner: `postgres`
6. Click en "Save"

**Opción B - Usando psql:**
```bash
psql -U postgres
CREATE DATABASE project_lab_db;
\c project_lab_db
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
\q
```

**Opción C - Usando el script SQL:**
```bash
# En pgAdmin, abre Query Tool y ejecuta:
# d:\project-lab\project-lab-backend\scripts\create-local-database.sql
```

### Paso 3: Verificar Configuración

Verifica que tu archivo `.env` tenga:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=ProjectLab17*
DB_DATABASE=project_lab_db
```

**IMPORTANTE**: Si tu contraseña de PostgreSQL es diferente, actualiza `DB_PASSWORD`.

### Paso 4: Iniciar el Backend

```bash
cd d:\project-lab\project-lab-backend
npm run start:dev
```

El backend debería:
1. Conectarse a PostgreSQL local
2. Crear automáticamente todas las tablas (por `synchronize: true`)
3. Ejecutar el seeder del usuario administrador
4. Mostrar el mensaje de éxito

### Paso 5: Ejecutar Scripts de Seed (Opcional)

Si necesitas datos de prueba, ejecuta estos scripts en pgAdmin:

```bash
# 1. Roles y permisos
scripts/manage-roles-permissions.sql

# 2. Menús de navegación
scripts/seed-navigation-menus.sql
```

## 🔍 Verificación

### Comprobar Tablas Creadas
```sql
-- En pgAdmin o psql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

Deberías ver tablas como:
- `users`
- `roles`
- `patients`
- `orders`
- `exams`
- `exam_types`
- `results`
- `billing`
- `medical_records`
- `promotions`
- `menu_items`
- `role_menus`

### Verificar Usuario Admin
```sql
SELECT email, "firstName", "lastName" 
FROM users 
WHERE email = 'admin@laboratorimc.com';
```

## 🔧 Troubleshooting

### Error: "password authentication failed"
- Verifica que la contraseña en `.env` sea correcta
- Intenta conectarte manualmente con pgAdmin usando las mismas credenciales

### Error: "database does not exist"
- Ejecuta el script `create-local-database.sql`
- O crea la base de datos manualmente en pgAdmin

### Error: "connect ECONNREFUSED"
- PostgreSQL no está corriendo
- Inicia el servicio de PostgreSQL

### Error: "relation does not exist"
- Las tablas no se crearon automáticamente
- Verifica que `synchronize: true` esté en `app.module.ts`
- Borra la base de datos y déjala recrear

## 📊 Credenciales por Defecto

**Usuario Administrador:**
- Email: `admin@laboratorimc.com`
- Contraseña: `Admin123!`
- Rol: ADMIN
- Permisos: Todos (13 permisos)

## 💰 Ventajas de Usar PostgreSQL Local

✅ Sin costos de hosting
✅ Desarrollo más rápido (sin latencia de red)
✅ Control total de los datos
✅ Fácil debugging y testing
✅ No requiere conexión a internet
✅ Ideal para desarrollo MVP

## 🚀 Próximos Pasos

Cuando tu MVP esté listo para producción, solo necesitas:
1. Cambiar `DB_HOST` a la IP del servidor remoto
2. Actualizar credenciales
3. La aplicación automáticamente usará SSL

## 📝 Notas

- El seeder del admin se ejecuta automáticamente al iniciar
- `synchronize: true` solo debe usarse en desarrollo
- Para producción, usa migraciones de TypeORM
- Los scripts SQL están en: `d:\project-lab\project-lab-backend\scripts\`

---
**Última actualización**: 29 de Octubre de 2025
**Configuración**: Desarrollo Local
