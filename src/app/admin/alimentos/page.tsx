import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button-variants";
import { Badge } from "@/components/ui/badge";
import { FOOD_CATEGORY_LABELS } from "@/lib/constants";
import { FoodCategory } from "@prisma/client";

export default async function AdminFoodsPage() {
  const foods = await prisma.food.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { equivalentsFrom: true, equivalentsTo: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Alimentos</h1>
        <Link href="/admin/alimentos/nuevo" className={buttonVariants()}>
          + Nuevo alimento
        </Link>
      </div>

      {foods.length === 0 ? (
        <p className="text-muted-foreground">No hay alimentos aún.</p>
      ) : (
        <div className="border rounded-lg divide-y">
          {foods.map((food) => {
            const equivalentCount = food._count.equivalentsFrom + food._count.equivalentsTo;
            return (
              <Link
                key={food.id}
                href={`/admin/alimentos/${food.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
              >
                <div>
                  <p className="font-medium">{food.name}</p>
                  <p className="text-sm text-muted-foreground">{food.servingSize}</p>
                </div>
                <div className="flex items-center gap-2">
                  {food.category && (
                    <Badge variant="secondary">
                      {FOOD_CATEGORY_LABELS[food.category as FoodCategory]}
                    </Badge>
                  )}
                  <span className="text-sm text-muted-foreground">
                    {equivalentCount} equiv.
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
