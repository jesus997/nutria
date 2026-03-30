import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const food = await prisma.food.findUnique({
    where: { id },
    select: {
      id: true, name: true, servingSize: true, category: true, slug: true,
      calories: true, protein: true, carbs: true, fat: true,
    },
  });

  if (!food) return NextResponse.json(null, { status: 404 });

  return NextResponse.json(food, {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
  });
}
