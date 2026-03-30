# Convenciones del Proyecto — NutrIA

## Idioma

- **Código fuente**: Todo en inglés — variables, funciones, métodos, clases, interfaces, tipos, enums, constantes, etc.
- **Base de datos**: Todo en inglés — nombres de tablas, columnas, índices, relaciones, seeds, migraciones.
- **Comentarios en código**: En inglés.
- **Documentación** (README, DESIGN, CONTRIBUTING, etc.): En español.
- **UI / textos visibles al usuario**: En español (con posibilidad de i18n a futuro).
- **Commits**: En inglés.

## Ejemplos

| Concepto | ❌ Incorrecto | ✅ Correcto |
|---|---|---|
| Tabla | `alimentos` | `foods` |
| Columna | `tamaño_porcion` | `serving_size` |
| Variable | `alimentoEquivalente` | `equivalentFood` |
| Función | `obtenerEquivalentes()` | `getEquivalents()` |
| Enum | `PROTEINA` | `PROTEIN` |
| Tipo | `AlimentoEquivalente` | `FoodEquivalent` |
| Componente | `TarjetaAlimento` | `FoodCard` |

## Nomenclatura

- **Variables y funciones**: camelCase (`equivalentFood`, `getEquivalents`)
- **Tipos, interfaces, clases, componentes**: PascalCase (`FoodCard`, `FoodEquivalent`)
- **Constantes y enums**: UPPER_SNAKE_CASE (`PROTEIN`, `CARBOHYDRATE`)
- **Tablas de BD (Prisma models)**: PascalCase singular (`Food`, `FoodEquivalent`)
- **Columnas de BD**: camelCase (Prisma default)
- **Archivos de componentes**: kebab-case (`food-card.tsx`)
- **Archivos de utilidades/lib**: kebab-case (`get-equivalents.ts`)

## Commits

Se recomienda (no obligatorio) usar [Conventional Commits](https://www.conventionalcommits.org/) en inglés:

```
feat: add food equivalents search
fix: correct bidirectional equivalence query
refactor: extract food card component
test: add food validation schema tests
docs: update design document
```

## Testing

- Todo código debe tener tests asociados.
- Tests unitarios para lógica de negocio (búsqueda de equivalencias, validaciones).
- Tests de integración para API routes y operaciones de BD.
- Tests de componentes para UI crítica.
- Nombrar archivos de test junto al archivo que prueban: `food-schema.test.ts`.

## Manejo de Errores

Seguir los estándares de Next.js:

- **`error.tsx`**: Componente de error por ruta (Error Boundary).
- **`not-found.tsx`**: Para recursos no encontrados, usar `notFound()` de `next/navigation`.
- **`global-error.tsx`**: Error boundary global en `app/global-error.tsx`.
- **`loading.tsx`**: Estados de carga por ruta con Suspense.
- **API Routes / Server Actions**: Retornar respuestas estructuradas con status codes HTTP apropiados.
- **Validación**: Validar inputs tanto en cliente como en servidor. Usar Zod para schemas de validación.

## Patrones del Proyecto

### Server Actions
- Ubicar en `src/lib/actions/` con un archivo por entidad (ej: `food.ts`, `equivalent.ts`).
- Siempre validar con Zod antes de escribir a BD.
- Usar `revalidatePath()` después de mutaciones.

### Validaciones Zod
- Ubicar en `src/lib/validations/` con un archivo por entidad.
- Cada archivo de validación debe tener su archivo de test junto a él (`*.test.ts`).
- Exportar el schema y el tipo inferido.

### Formularios
- Los formularios son Client Components (`"use client"`).
- Usar `form action={serverAction}` para envío.
- Los Selects controlados de shadcn/base-ui necesitan `<input type="hidden">` explícitos.
- Reutilizar el mismo componente de formulario para crear y editar.

### Equivalencias bidireccionales
- `FoodEquivalent` almacena una sola dirección (`fromId` → `toId`).
- Al consultar equivalentes de un alimento, siempre buscar en ambas direcciones:
  ```ts
  where: { OR: [{ fromId: id }, { toId: id }] }
  ```
- Al crear una equivalencia, verificar que no exista ya en ninguna dirección antes de insertar.

### Componentes UI
- `buttonVariants` está en `src/components/ui/button-variants.ts` (sin `"use client"`).
- Para links con estilo de botón en Server Components, usar `<Link className={buttonVariants(...)}>`.
- Para botones de submit en Server Components, usar `<button type="submit">` nativo.

### Diseño Responsive
- La app se usa principalmente en móvil — el diseño responsive es crítico.
- Patrón para listas: cards en mobile, tabla en desktop.
- Formularios: `max-w-md` funciona en ambos tamaños.

### API Routes vs Server Actions
- **Server Actions**: para operaciones CRUD estándar (crear, editar, eliminar alimentos y equivalencias).
- **API Routes**: para búsqueda en tiempo real (autocompletado de alimentos).
