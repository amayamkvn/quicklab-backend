# Crear Usuario Administrador

## Método 1: Usando el Endpoint API (Recomendado)

Ahora puedes crear el usuario administrador fácilmente haciendo una petición POST al backend:

### Opción A: Usando cURL (PowerShell)

```powershell
Invoke-WebRequest -Uri "http://localhost:3000/database/seed/admin" -Method POST -ContentType "application/json" | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json
```

### Opción B: Usando cURL (CMD/Bash)

```bash
curl -X POST http://localhost:3000/database/seed/admin
```

### Opción C: Usando Postman o Thunder Client

```
POST http://localhost:3000/database/seed/admin
```

### Opción D: Navegador

Simplemente abre en tu navegador:
```
http://localhost:3000/database/seed/admin
```
(Nota: Algunos navegadores pueden no permitir POST desde la barra de direcciones)

## Respuesta Esperada

```json
{
  "success": true,
  "data": {
    "roleCreated": true,
    "roleUpdated": false,
    "userCreated": true,
    "userUpdated": false,
    "message": "Usuario administrador creado exitosamente. Por favor cambia la contraseña después del primer login.",
    "credentials": {
      "email": "admin@laboratorimc.com",
      "password": "Admin123!"
    }
  },
  "timestamp": "2025-10-25T..."
}
```

## Credenciales del Administrador

Después de ejecutar el seed, podrás iniciar sesión con:

- **Email:** `admin@laboratorimc.com`
- **Password:** `Admin123!`

## Permisos del Administrador

El rol de administrador tiene TODOS los permisos del sistema (39 permisos):

✅ Usuarios (crear, leer, actualizar, eliminar)
✅ Pacientes (CRUD completo)
✅ Ordenes (CRUD + cancelar)
✅ Tipos de Examen (CRUD completo)
✅ Resultados (CRUD + validar + entregar)
✅ Facturas (CRUD completo)
✅ Historiales Médicos (CRUD completo)
✅ Promociones (CRUD + gestionar + aplicar)
✅ Reportes (ver + exportar)
✅ Sistema (gestión completa + audit logs)

## Método 2: Script de Línea de Comando

Si prefieres usar el script original (requiere que la base de datos esté accesible):

```bash
npm run seed:admin
```

## Notas de Seguridad

⚠️ **IMPORTANTE:**
- Cambia la contraseña del administrador después del primer login
- Este endpoint puede ejecutarse múltiples veces de forma segura
- Si el usuario ya existe, solo se actualizarán sus permisos
- El endpoint está disponible en desarrollo, considéralo proteger en producción
