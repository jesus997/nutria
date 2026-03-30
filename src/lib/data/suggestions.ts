import { prisma } from "@/lib/prisma";

const LIMIT = 6;

import { FoodCategory } from "@prisma/client";

type FoodSuggestion = {
  id: string;
  name: string;
  slug: string;
  servingSize: string;
  category: FoodCategory | null;
  isFavorite: boolean;
};

export async function getFoodSuggestions(userId: string): Promise<FoodSuggestion[]> {
  // 1. User's favorites (up to LIMIT)
  const favorites = await prisma.foodFavorite.findMany({
    where: { userId },
    include: { food: { select: { id: true, name: true, slug: true, servingSize: true, category: true } } },
    orderBy: { createdAt: "desc" },
    take: LIMIT,
  });

  if (favorites.length >= LIMIT) {
    return favorites.map((f) => ({ ...f.food, isFavorite: true }));
  }

  // 2. Fill remaining slots with most-viewed globally (excluding already shown)
  const excludeIds = favorites.map((f) => f.foodId);

  const topViewed = await prisma.foodView.groupBy({
    by: ["foodId"],
    _count: { foodId: true },
    where: { foodId: { notIn: excludeIds } },
    orderBy: { _count: { foodId: "desc" } },
    take: LIMIT - favorites.length,
  });

  const topFoods = await prisma.food.findMany({
    where: { id: { in: topViewed.map((v) => v.foodId) } },
    select: { id: true, name: true, slug: true, servingSize: true, category: true },
  });

  // Preserve ranking order from topViewed
  const topFoodsOrdered = topViewed
    .map((v) => topFoods.find((f) => f.id === v.foodId))
    .filter(Boolean) as typeof topFoods;

  return [
    ...favorites.map((f) => ({ ...f.food, isFavorite: true })),
    ...topFoodsOrdered.map((f) => ({ ...f, isFavorite: false })),
  ];
}

export async function getFavoriteIds(userId: string): Promise<string[]> {
  const favs = await prisma.foodFavorite.findMany({
    where: { userId },
    select: { foodId: true },
  });
  return favs.map((f) => f.foodId);
}
