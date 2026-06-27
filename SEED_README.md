# Seed de Datos de Prueba

Este proyecto incluye un sistema de seed automático que limpia y carga datos de prueba en la base de datos cada vez que se levanta el backend en modo desarrollo.

## ¿Cómo Funciona?

Cuando inicias el backend con `npm run start:dev`, automáticamente se ejecuta el seeder que:

1. **Limpia todas las tablas** - Elimina todos los registros existentes
2. **Inserta datos de prueba** - Crea un registro de prueba por cada tabla

## Datos de Prueba Incluidos

### 🔐 Usuario Administrador
- **Email:** admin@lab.com
- **Contraseña:** admin123
- **Rol:** Administrador (acceso total)

### 👤 Paciente
- **Nombre:** Juan Pérez García
- **Documento:** 12345678
- **Email:** juan.perez@email.com

### 🧪 Tipo de Examen
- **Código:** HEM-001
- **Nombre:** Hemograma Completo
- **Precio:** $25.00

### 📝 Orden
- **Número:** ORD-2024-0001
- **Estado:** Pendiente

### 💰 Factura
- **Número:** INV-2024-0001
- **Total:** $28.00

### 🎉 Promoción
- **Código:** PROMO2024
- **Descuento:** 10%

## Archivos Relacionados

### Scripts SQL
- `scripts/seed-test-data.sql` - Script SQL con todos los datos de prueba

### Seeders TypeScript
- `src/database/seeders/development-seeder.ts` - Seeder principal que ejecuta el script SQL
- `src/database/seed.ts` - Comando para ejecutar seeders manualmente
- `src/main.ts` - Configurado para ejecutar seed automáticamente al iniciar

## Ejecutar Seed Manualmente

Si necesitas ejecutar el seed manualmente sin reiniciar el servidor:

```bash
npm run seed
```

## Desactivar el Seed Automático

El seed solo se ejecuta en modo desarrollo. Para desactivarlo, puedes:

1. Establecer `NODE_ENV=production` en tu `.env`
2. Comentar las líneas del seed en `src/main.ts`:

```typescript
// if (process.env.NODE_ENV !== 'production') {
//   console.log('\n🌱 Ejecutando seeder de desarrollo...\n');
//   const dataSource = app.get(DataSource);
//   const devSeeder = new DevelopmentSeeder(dataSource);
//   await devSeeder.run();
// }
```

## Modificar los Datos de Prueba

Para agregar o modificar datos de prueba, edita el archivo:

```
scripts/seed-test-data.sql
```

El script usa SQL estándar de PostgreSQL y se ejecuta cada vez que inicia el backend.

## ⚠️ Advertencias

- **El seed limpia TODA la base de datos** - Solo úsalo en desarrollo
- **No ejecutar en producción** - El código verifica `NODE_ENV` automáticamente
- **Se ejecuta en cada inicio** - Perderás datos si reinicias el backend

## Tablas Incluidas

1. ✅ roles
2. ✅ users
3. ✅ patients
4. ✅ exam_types
5. ✅ orders
6. ✅ order_exams
7. ✅ results
8. ✅ medical_records
9. ✅ invoices
10. ✅ promotions
11. ✅ menu_items
12. ✅ role_menus
