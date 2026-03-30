# NutrIA

Web app del mundo fit/salud para encontrar equivalencias de alimentos. Selecciona un alimento y descubre todas las opciones equivalentes en valor nutricional.

## Stack

- **Framework**: Next.js 16 (App Router)
- **Lenguaje**: TypeScript
- **Base de datos**: PostgreSQL (Neon) + Prisma
- **Auth**: NextAuth.js v5 + GitHub
- **UI**: Tailwind CSS v4 + shadcn/ui (base-ui)
- **Validación**: Zod
- **Testing**: Vitest + React Testing Library
- **Deploy**: Vercel

## Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/nutria.git
cd nutria

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Generar cliente de Prisma y aplicar migraciones
npx prisma migrate dev

# Poblar la base de datos con datos de ejemplo
npm run seed

# Iniciar el servidor de desarrollo
npm run dev
```

## Variables de entorno

Ver [.env.example](./.env.example) para la lista completa.

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | URL de conexión a PostgreSQL (Neon) |
| `AUTH_SECRET` | Secreto para NextAuth (genera con `openssl rand -base64 32`) |
| `AUTH_GOOGLE_ID` | Client ID de tu Google OAuth App |
| `AUTH_GOOGLE_SECRET` | Client Secret de tu Google OAuth App |
| `ALLOWED_EMAILS` | Emails permitidos separados por coma (opcional) |

## Scripts

```bash
npm run dev        # Servidor de desarrollo
npm run build      # Build de producción
npm run start      # Servidor de producción
npm run test       # Tests en modo watch
npm run test:run   # Tests una sola vez
npm run lint       # Linter
npm run seed       # Poblar BD con datos de ejemplo
```

## Documentación

- [CONVENTIONS.md](./CONVENTIONS.md) — Convenciones de código
- [DESIGN.md](./DESIGN.md) — Diseño del sistema y entidades
- [TECH_DECISIONS.md](./TECH_DECISIONS.md) — Decisiones técnicas
- [CONTRIBUTING.md](./CONTRIBUTING.md) — Cómo contribuir

## Licencia

Business Source License 1.1 — ver [LICENSE](./LICENSE)
