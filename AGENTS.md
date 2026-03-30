<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# NutrIA — Contexto para Agentes de IA

## Sobre el proyecto

NutrIA es una web app del mundo fit/salud donde los usuarios pueden encontrar equivalencias de alimentos. Al seleccionar un alimento (ej: 1 porción de pechuga de pavo), el sistema muestra todos los alimentos equivalentes en valor nutricional. Construida con Next.js 16, TypeScript, Prisma, PostgreSQL y shadcn/ui.

Antes de escribir código, lee los siguientes documentos:

## Documentos de referencia obligatorios

- **[CONVENTIONS.md](./CONVENTIONS.md)** — Reglas de idioma (código en inglés, UI en español), nomenclatura, testing obligatorio, manejo de errores, y patrones del proyecto.
- **[DESIGN.md](./DESIGN.md)** — Entidades del dominio, modelo de equivalencias, y progreso de implementación.
- **[TECH_DECISIONS.md](./TECH_DECISIONS.md)** — Decisiones técnicas con justificaciones.
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** — Estructura esperada para nuevos módulos, checklist de PR.

## Reglas críticas

1. **Código y BD en inglés**, documentación y UI en español.
2. **Tests obligatorios** para todo código nuevo. Schemas Zod en `src/lib/validations/` con `*.test.ts` junto al archivo.
3. **shadcn/ui usa base-ui, NO Radix**. No existe `asChild`. Los Selects controlados necesitan `<input type="hidden">` explícitos. `onValueChange` puede pasar `null` — usar `(v) => setState(v ?? "")`.
4. **Prisma Decimal/Date** no son serializables a Client Components. Convertir antes de pasar como props.
5. **Para delete con userId**, usar `deleteMany` en vez de `delete`.
6. **Botones de submit en Server Components**: usar `<button type="submit">` nativo, no el componente `Button` de base-ui.
7. **Catálogo de alimentos global**: `Food` no tiene `userId`, es compartido entre todos los usuarios.
8. **Equivalencias bidireccionales**: `FoodEquivalent` tiene `fromId` y `toId`. Al consultar equivalentes de un alimento, buscar tanto `fromId = id` como `toId = id`.
9. **Auth centralizado**: Importar `getAuthUserId` de `src/lib/auth-utils.ts`. No definir localmente en server actions.
10. **Iconos**: Usar Lucide React. No usar SVGs inline.
11. **Tipos compartidos**: Interfaces usadas por server actions y componentes van en `src/lib/types/`. No re-exportar tipos desde archivos `"use server"`.
12. **Datos cacheados**: Funciones con `unstable_cache` van en `src/lib/data/`. Los archivos `"use server"` delegan a estas funciones.
13. **`buttonVariants`** está en `src/components/ui/button-variants.ts` (sin `"use client"`) para poder usarse en Server Components.
