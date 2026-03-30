import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button-variants";
import { Badge } from "@/components/ui/badge";
import { FOOD_CATEGORY_LABELS } from "@/lib/constants";
import { FoodCategory } from "@prisma/client";
import { AddEquivalentForm } from "@/components/food/add-equivalent-form";
import { removeEquivalent, deleteFood } from "@/lib/actions/food";

export default async function FoodDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const food = await prisma.food.findUnique({
    where: { id },
    include: {
      equivalentsFrom: { include: { to: true } },
      equivalentsTo: { include: { from: true } },
    },
  });

  if (!food) notFound();

  // Normalize equivalents to a flat list regardless of direction
  const equivalents = [
    ...food.equivalentsFrom.map((e) => ({ id: e.id, food: e.to })),
    ...food.equivalentsTo.map((e) => ({ id: e.id, food: e.from })),
  ].sort((a, b) => a.food.name.localeCompare(b.food.name));

  const existingIds = equivalents.map((e) => e.food.id);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <Link href="/admin/alimentos" className="text-sm text-muted-foreground hover:text-foreground">
            ← Alimentos
          </Link>
          <h1 className="text-2xl font-bold mt-1">{food.name}</h1>
          <p className="text-muted-foreground">{food.servingSize}</p>
        </div>
        <Link href={`/admin/alimentos/${id}/editar`} className={buttonVariants({ variant: "outline" })}>
          Editar
        </Link>
        <form action={async () => { "use server"; await deleteFood(id); }}>
          <button type="submit" className={buttonVariants({ variant: "destructive" })}>
            Eliminar
          </button>
        </form>
      </div>

      {/* Macros */}
      {(food.calories || food.protein || food.carbs || food.fat) && (
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Calorías", value: food.calories },
            { label: "Proteína", value: food.protein, unit: "g" },
            { label: "Carbos", value: food.carbs, unit: "g" },
            { label: "Grasa", value: food.fat, unit: "g" },
          ].map(({ label, value, unit }) =>
            value != null ? (
              <div key={label} className="border rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">{value}{unit}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            ) : null
          )}
        </div>
      )}

      {food.category && (
        <Badge variant="secondary">{FOOD_CATEGORY_LABELS[food.category as FoodCategory]}</Badge>
      )}

      {/* Equivalents */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Equivalencias ({equivalents.length})</h2>
        <AddEquivalentForm foodId={id} existingIds={existingIds} />

        {equivalents.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin equivalencias aún.</p>
        ) : (
          <div className="border rounded-lg divide-y">
            {equivalents.map(({ id: eqId, food: eq }) => (
              <div key={eqId} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium">{eq.name}</p>
                  <p className="text-sm text-muted-foreground">{eq.servingSize}</p>
                </div>
                <form
                  action={async () => {
                    "use server";
                    await removeEquivalent(eqId, id);
                  }}
                >
                  <button type="submit" className="text-sm text-destructive hover:underline">
                    Quitar
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
