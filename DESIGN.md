# Diseño del Sistema — NutrIA

## Visión general

NutrIA es una web app del mundo fit/salud donde los usuarios pueden encontrar equivalencias de alimentos. Al seleccionar un alimento (ej: 1 porción de pechuga de pavo), el sistema muestra todos los alimentos equivalentes en valor nutricional (ej: 140g pechuga de pollo, 4 huevos + 3 claras).

## Entidades del dominio

### Food (Alimento)

Catálogo global de alimentos. No pertenece a ningún usuario — es compartido.

| Campo | Tipo | Descripción |
|---|---|---|
| id | String (cuid) | Identificador único |
| name | String | Nombre del alimento (ej: "Pechuga de pavo") |
| servingSize | String | Descripción de la porción (ej: "1 porción (90g)", "1 taza") |
| servingGrams | Float? | Peso de la porción en gramos (referencia) |
| calories | Float? | Calorías por porción |
| protein | Float? | Proteína en gramos por porción |
| carbs | Float? | Carbohidratos en gramos por porción |
| fat | Float? | Grasa en gramos por porción |
| category | FoodCategory? | Categoría del alimento |
| createdAt | DateTime | Fecha de creación |
| updatedAt | DateTime | Fecha de última actualización |

### FoodEquivalent (Equivalencia)

Relación muchos-a-muchos entre alimentos. La relación es bidireccional: si A es equivalente a B, también B es equivalente a A. Se almacena una sola dirección y se consulta en ambas.

| Campo | Tipo | Descripción |
|---|---|---|
| id | String (cuid) | Identificador único |
| fromId | String | ID del alimento origen |
| toId | String | ID del alimento destino |
| note | String? | Nota opcional (ej: "misma proteína pero menos grasa") |
| createdAt | DateTime | Fecha de creación |

Constraint único: `(fromId, toId)` — no puede haber duplicados en la misma dirección.

### User (Usuario)

Usuarios autenticados vía GitHub. Por ahora solo para acceso controlado. En el futuro podrán ser nutriólogos con pacientes.

### Enums

```
FoodCategory:
  PROTEIN       — Proteínas (carnes, huevos, leguminosas)
  CARBOHYDRATE  — Carbohidratos (cereales, tubérculos)
  FAT           — Grasas (aceites, frutos secos)
  VEGETABLE     — Verduras
  FRUIT         — Frutas
  DAIRY         — Lácteos
  LEGUME        — Leguminosas
  OTHER         — Otro

UserRole:
  USER   — Usuario regular
  ADMIN  — Administrador (puede gestionar el catálogo)
```

## Flujo principal

1. Usuario abre la app y ve un buscador de alimentos.
2. Escribe o selecciona un alimento del catálogo.
3. El sistema muestra la lista de equivalencias (alimentos equivalentes).
4. Cada equivalencia muestra: nombre, porción, y opcionalmente una nota.

## Modelo de equivalencias

La equivalencia es una relación semántica definida manualmente (por un admin o nutriólogo). No se calcula automáticamente por macros — es una decisión nutricional experta.

Ejemplo:
- 1 porción de pechuga de pavo (90g) ≡ 140g de pechuga de pollo
- 1 porción de pechuga de pavo (90g) ≡ 4 huevos + 3 claras
- 1 porción de pechuga de pavo (90g) ≡ 1 lata de atún en agua (120g)

## Roadmap

### Fase 1 — MVP (actual)
- [x] Setup del proyecto
- [ ] Catálogo de alimentos (CRUD para admin)
- [ ] Búsqueda de alimentos
- [ ] Visualización de equivalencias
- [ ] Auth con GitHub

### Fase 2 — Nutriólogos y pacientes
- [ ] Roles: NUTRITIONIST, PATIENT
- [ ] Recetas con ingredientes
- [ ] Equivalencias de recetas completas
- [ ] Asignación de dietas (nutriólogo → paciente)
- [ ] Vista del paciente: ver su dieta y equivalentes

## Stack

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
