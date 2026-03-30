import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const foods = await prisma.food.findMany({
    select: { id: true, name: true, servingSize: true, category: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(foods, {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
  });
}
