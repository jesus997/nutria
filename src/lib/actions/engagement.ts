"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth-utils";

export async function recordFoodView(foodId: string) {
  try {
    const userId = await getAuthUserId();
    await prisma.foodView.create({ data: { userId, foodId } });
  } catch {
    // Silently ignore — view tracking is non-critical
  }
}

export async function toggleFavorite(foodId: string) {
  const userId = await getAuthUserId();

  const existing = await prisma.foodFavorite.findUnique({
    where: { userId_foodId: { userId, foodId } },
  });

  if (existing) {
    await prisma.foodFavorite.delete({ where: { id: existing.id } });
  } else {
    await prisma.foodFavorite.create({ data: { userId, foodId } });
  }

  revalidatePath("/");
}
