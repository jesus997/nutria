import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [from, to] = await Promise.all([
    prisma.foodEquivalent.findMany({
      where: { fromId: id },
      include: { to: true },
    }),
    prisma.foodEquivalent.findMany({
      where: { toId: id },
      include: { from: true },
    }),
  ]);

  const equivalents = [
    ...from.map((e) => e.to),
    ...to.map((e) => e.from),
  ].sort((a, b) => a.name.localeCompare(b.name));

  return NextResponse.json(equivalents, {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
  });
}
