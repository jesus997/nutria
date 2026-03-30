import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getFoodSuggestions } from "@/lib/data/suggestions";
import { FoodSearch } from "@/components/food/food-search";
import { FoodCategory } from "@prisma/client";

export default async function FoodSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const food = await prisma.food.findUnique({
    where: { slug },
    select: {
      id: true, name: true, slug: true, servingSize: true, category: true,
      calories: true, protein: true, carbs: true, fat: true,
    },
  });

  if (!food) notFound();

  const session = await auth();
  const userId = session?.user?.id;

  const suggestions = userId
    ? await getFoodSuggestions(userId)
    : await prisma.food.findMany({
        select: { id: true, name: true, slug: true, servingSize: true, category: true },
        orderBy: { name: "asc" },
        take: 6,
      }).then((foods) => foods.map((f) => ({ ...f, category: f.category as FoodCategory | null, isFavorite: false })));

  const favoriteIds = suggestions.filter((s) => s.isFavorite).map((s) => s.id);

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 flex flex-col items-center px-4 pt-16 pb-8">
        <div className="w-full max-w-xl space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">NutrIA</h1>
            <p className="text-muted-foreground">
              Busca un alimento y descubre sus equivalencias
            </p>
          </div>
          <FoodSearch
            suggestions={suggestions}
            initialFavoriteIds={favoriteIds}
            isAuthenticated={!!userId}
            initialFood={food}
          />
        </div>
      </main>
    </div>
  );
}
