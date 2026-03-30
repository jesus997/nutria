import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const exclude = req.nextUrl.searchParams.get("exclude") ?? "";

  if (q.length < 2) return NextResponse.json([]);

  const foods = await prisma.food.findMany({
    where: {
      name: { contains: q, mode: "insensitive" },
      id: { not: exclude },
    },
    select: { id: true, name: true, servingSize: true, category: true, slug: true },
    orderBy: { name: "asc" },
    take: 10,
  });

  return NextResponse.json(foods, {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
  });
}
