# Tablero de Copropiedades

Aplicacion web para gestionar reportes de mantenimiento por copropiedad,
con semaforo de vencimiento, fotos, y exportacion a Excel.

## Variables de entorno necesarias

Crea un archivo `.env.local` (o configuralas en Vercel) con:

```
NEXT_PUBLIC_SUPABASE_URL=https://kxqhzitfhbfocdoddffb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_8agbxCSUb1Ap9AYGePFctw_Am3iwPoR
```

## Desarrollo local

```
npm install
npm run dev
```

## Despliegue en Vercel

1. Sube este codigo a un repositorio de GitHub.
2. En Vercel, "Add New Project" -> importa el repositorio.
3. En "Environment Variables" agrega las dos variables de arriba.
4. Deploy.

## Base de datos (Supabase)

Tabla `reportes` y bucket de storage `fotos-reportes` ya deben existir
(ver instrucciones SQL que Claude te compartio en la conversacion).
