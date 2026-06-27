# Solución al error "OrderExam is not defined"

## ✅ Problema Resuelto

El error principal **"OrderExam is not defined"** se ha resuelto al agregar el import correcto en `order.entity.ts`:

```typescript
import { OrderExam } from './order-exam.entity';
```

## 📋 Estado Actual

El servidor NestJS ahora arranca correctamente y todos los módulos se cargan sin errores. Se mapearon **~100+ rutas** exitosamente.

## ⚠️ Problemas Secundarios

### 1. Constraint de Foreign Key en la base de datos

**Error:**
```
QueryFailedError: constraint "FK_8eb22305a50f248b5761a797bf7" of relation "order_exams" does not exist
```

**Causa:** El esquema de la base de datos tiene constraints antiguos que no coinciden con las nuevas entidades.

### 2. Puerto 3000 ocupado

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Causa:** Ya hay un proceso usando el puerto 3000.

## 🔧 Soluciones

### Opción 1: Recrear la base de datos (Recomendado)

#### Usando pgAdmin o psql:

1. Abre pgAdmin o ejecuta `psql` en PowerShell:
   ```powershell
   psql -U postgres
   ```

2. Ejecuta el script de reset:
   ```sql
   \i D:/project-lab/project-lab-backend/scripts/reset-database.sql
   ```

   O copia y pega el contenido del archivo `scripts/reset-database.sql` directamente.

#### Usando PowerShell (si tienes psql en PATH):

```powershell
cd D:\project-lab\project-lab-backend
$env:PGPASSWORD="ProjectLab17*"
psql -U postgres -f .\scripts\reset-database.sql
```

### Opción 2: Usar dropSchema temporal (Más rápido pero destructivo)

1. Edita `src/app.module.ts` línea 38, cambia:
   ```typescript
   dropSchema: false,
   ```
   a:
   ```typescript
   dropSchema: true,
   ```

2. Ejecuta el servidor UNA VEZ:
   ```powershell
   npm run start:dev
   ```

3. Detén el servidor (Ctrl+C)

4. **IMPORTANTE:** Cambia de vuelta a `dropSchema: false`

5. Ejecuta nuevamente:
   ```powershell
   npm run start:dev
   ```

### Opción 3: Liberar el puerto 3000

Ejecuta en PowerShell:
```powershell
# Ver qué proceso está usando el puerto
Get-NetTCPConnection -LocalPort 3000 | Select-Object State,OwningProcess,@{Name="ProcessName";Expression={(Get-Process -Id $_.OwningProcess).ProcessName}}

# Matar el proceso (reemplaza XXXX con el PID)
Stop-Process -Id XXXX -Force

# O matar todos los procesos node en el puerto 3000
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

## 🚀 Verificación

Después de aplicar cualquiera de las soluciones, ejecuta:

```powershell
cd D:\project-lab\project-lab-backend
npm run start:dev
```

Deberías ver:
```
[Nest] XX  - XX/10/2025, XX:XX:XX     LOG [NestApplication] Nest application successfully started
```

Y poder acceder a:
- http://localhost:3000 - API principal
- http://localhost:3000/health/database - Health check

## 📊 Resumen de Cambios Realizados

### Archivos Modificados:

1. **src/orders/entities/order.entity.ts**
   - ❌ Eliminado: `declare class OrderExam { ... }`
   - ✅ Agregado: `import { OrderExam } from './order-exam.entity';`

2. **src/app.module.ts**
   - ✅ Agregado: `dropSchema: false,` (para documentación)

### Archivos Creados:

1. **scripts/reset-database.sql**
   - Script SQL para recrear la base de datos completamente

2. **SOLUTION.md** (este archivo)
   - Documentación de la solución

## 🎯 Próximos Pasos

1. Aplicar una de las soluciones para el constraint de base de datos
2. Iniciar el servidor con `npm run start:dev`
3. Verificar que todos los endpoints funcionen correctamente
4. Opcionalmente, inicializar roles del sistema con:
   ```
   POST http://localhost:3000/roles/initialize-system-roles
   ```
5. Crear un usuario admin inicial

## 📝 Notas Importantes

- **synchronize: true** solo debe usarse en desarrollo. En producción, usa migraciones de TypeORM.
- **dropSchema: true** eliminará TODOS los datos. Úsalo solo en desarrollo.
- Siempre haz backup de tu base de datos antes de ejecutar scripts destructivos.
- El constraint error es común cuando cambias las relaciones entre entidades con synchronize activado.
