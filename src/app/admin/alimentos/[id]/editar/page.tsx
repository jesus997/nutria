import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { FoodForm } from "@/components/food/food-form";
import { updateFood } from "@/lib/actions/food";

export default async function EditFoodPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const food = await prisma.food.findUnique({ where: { id } });
  if (!food) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Editar alimento</h1>
      <FoodForm food={food} action={updateFood.bind(null, id)} />
    </div>
  );
}
