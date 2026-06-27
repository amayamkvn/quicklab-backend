# Database Seeders

Este directorio contiene los seeders para inicializar la base de datos con datos esenciales.

## Usuario Administrador

### Ejecutar Seeder

Para crear el usuario administrador, ejecuta:

```bash
cd project-lab-backend
npm run seed:admin
```

### Credenciales del Administrador

Después de ejecutar el seeder, se creará el siguiente usuario:

- **Email:** `admin@laboratorimc.com`
- **Password:** `Admin123!`
- **Rol:** Administrador (acceso completo a todos los módulos)

### Permisos del Administrador

El rol de administrador tiene TODOS los permisos del sistema:

#### Dashboard
- Ver dashboard
- Gestionar dashboard

#### Usuarios
- Ver usuarios
- Crear usuario
- Editar usuario
- Eliminar usuario
- Gestionar roles de usuarios

#### Roles y Permisos
- Ver roles
- Crear rol
- Editar rol
- Eliminar rol
- Asignar permisos

#### Pacientes
- Ver pacientes
- Crear paciente
- Editar paciente
- Eliminar paciente

#### Ordenes
- Ver ordenes
- Crear orden
- Editar orden
- Eliminar orden
- Cancelar orden

#### Exámenes
- Ver exámenes
- Crear examen
- Editar examen
- Eliminar examen
- Gestionar tipos de exámenes

#### Resultados
- Ver resultados
- Subir resultados
- Editar resultados
- Eliminar resultados
- Validar resultados
- Descargar resultados

#### Reportes
- Ver reportes
- Generar reportes
- Exportar reportes

#### Facturación
- Ver facturación
- Crear factura
- Editar factura
- Eliminar factura
- Procesar pagos
- Ver historial de pagos

#### Navegación
- Gestionar navegación
- Ver navegación

#### Configuración
- Ver configuración
- Editar configuración
- Gestionar sistema

#### Promociones
- Ver promociones
- Crear promoción
- Editar promoción
- Eliminar promoción

## Seguridad

⚠️ **IMPORTANTE:** 
- Cambia la contraseña del administrador después del primer login
- No uses estas credenciales en producción sin cambiarlas
- El seeder puede ejecutarse múltiples veces de forma segura (no duplicará el usuario)

## Re-ejecutar el Seeder

Si necesitas re-ejecutar el seeder (por ejemplo, para actualizar permisos):

```bash
npm run seed:admin
```

El script detectará si el usuario ya existe y solo actualizará los permisos si es necesario.
