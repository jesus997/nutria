# Decisiones Técnicas — NutrIA

Registro de decisiones técnicas tomadas durante el desarrollo del proyecto.

## 1. Persistencia

**PostgreSQL + Neon + Prisma**

- **Decisión**: PostgreSQL serverless con Neon (tier gratuito) y Prisma como ORM.
- **Razón**: PostgreSQL facilita queries complejas. Prisma da type-safety y migraciones. Neon es gratuito y serverless, compatible con Vercel.

## 2. Autenticación

**NextAuth.js v5 + Google Provider**

- **Decisión**: NextAuth con adapter de Prisma y Google como provider. Acceso controlado por whitelist de emails (`ALLOWED_EMAILS`).
- **Razón**: Google es el provider más familiar para el público objetivo (nutriólogos y pacientes). Mínimo esfuerzo, protege el catálogo en deploy público. Extensible a otros providers.

## 3. UI

**Tailwind CSS v4 + shadcn/ui (base-ui)**

- **Decisión**: Tailwind para estilos utilitarios, shadcn/ui para componentes.
- **Nota**: La versión actual de shadcn/ui usa `@base-ui/react` en vez de Radix. Esto implica:
  - No existe `asChild` en Button. Usar `buttonVariants` con `<Link>` directamente.
  - Los Selects controlados no generan hidden inputs automáticamente.
  - `buttonVariants` extraído a `button-variants.ts` para usarse en Server Components.

## 4. Testing

**Vitest + React Testing Library**

- **Decisión**: Vitest para unit/integración, React Testing Library para componentes.
- **Configuración**: `vitest.config.mts`, environment `node` por defecto, `jsdom` para componentes.

## 5. Manejo de Estado

**Server Components + Server Actions**

- **Decisión**: Priorizar Server Components y Server Actions. Estado en cliente solo donde es necesario.

## 6. Catálogo global de alimentos

**`Food` sin `userId`**

- **Decisión**: El catálogo de alimentos es global, no por usuario.
- **Razón**: Los alimentos y sus equivalencias son conocimiento nutricional universal. No tiene sentido que cada usuario tenga su propio catálogo duplicado.

## 7. Equivalencias bidireccionales con una sola dirección en BD

**`FoodEquivalent` con `fromId` + `toId`, consulta en ambas direcciones**

- **Decisión**: Almacenar una sola dirección por par. Al consultar, buscar `OR: [{ fromId: id }, { toId: id }]`.
- **Alternativas descartadas**:
  - Dos registros por par (A→B y B→A): Duplicación, riesgo de inconsistencia.
  - Tabla de adyacencia simétrica: Más compleja sin beneficio real.
- **Razón**: Una sola fuente de verdad por par. La consulta bidireccional es simple con Prisma.

## 8. API Routes para búsqueda en tiempo real

**API Route `/api/foods/search` para autocompletado**

- **Decisión**: La búsqueda de alimentos usa una API Route, no un Server Action.
- **Razón**: Los Server Actions revalidan la ruta actual en cada llamada, lo que causa recargas no deseadas en el buscador. La API Route es un endpoint HTTP puro.

## Resumen del Stack

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | Next.js (App Router) | 16 |
| Lenguaje | TypeScript | 5+ |
| BD | PostgreSQL (Neon) | — |
| ORM | Prisma | 6 |
| Auth | NextAuth.js + GitHub | v5 (beta) |
| UI | Tailwind CSS + shadcn/ui | v4 / base-ui |
| Validación | Zod | 4 |
| Testing | Vitest + RTL | 4 |
| Deploy | Vercel | — |
