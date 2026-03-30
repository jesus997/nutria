import { FoodForm } from "@/components/food/food-form";
import { createFood } from "@/lib/actions/food";

export default function NewFoodPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Nuevo alimento</h1>
      <FoodForm action={createFood} />
    </div>
  );
}
