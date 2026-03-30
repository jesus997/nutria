"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Food, FoodCategory } from "@prisma/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FOOD_CATEGORY_LABELS } from "@/lib/constants";

type Props = {
  food?: Food;
  action: (formData: FormData) => Promise<void>;
};

export function FoodForm({ food, action }: Props) {
  const router = useRouter();

  const [error, formAction, pending] = useActionState(
    async (_: string | null, formData: FormData) => {
      try {
        await action(formData);
        return null;
      } catch (e) {
        return (e as Error).message;
      }
    },
    null
  );

  return (
    <form action={formAction} className="space-y-4 max-w-md">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="space-y-1">
        <Label htmlFor="name">Nombre *</Label>
        <Input id="name" name="name" defaultValue={food?.name} required />
      </div>

      <div className="space-y-1">
        <Label htmlFor="servingSize">Porción *</Label>
        <Input
          id="servingSize"
          name="servingSize"
          placeholder="ej: 1 porción (90g), 1 taza, 140g"
          defaultValue={food?.servingSize}
          required
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="servingGrams">Peso de la porción (g)</Label>
        <Input
          id="servingGrams"
          name="servingGrams"
          type="number"
          min="0"
          step="0.1"
          defaultValue={food?.servingGrams ?? ""}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="category">Categoría</Label>
        <select
          id="category"
          name="category"
          defaultValue={food?.category ?? ""}
          className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
        >
          <option value="">Sin categoría</option>
          {Object.entries(FOOD_CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <fieldset className="border rounded-lg p-4 space-y-3">
        <legend className="text-sm font-medium px-1">Macros por porción (opcional)</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["calories", "protein", "carbs", "fat"] as const).map((field) => (
            <div key={field} className="space-y-1">
              <Label htmlFor={field}>
                {{ calories: "Calorías", protein: "Proteína (g)", carbs: "Carbos (g)", fat: "Grasa (g)" }[field]}
              </Label>
              <Input
                id={field}
                name={field}
                type="number"
                min="0"
                step="0.1"
                defaultValue={food?.[field] ?? ""}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : food ? "Guardar cambios" : "Crear alimento"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
