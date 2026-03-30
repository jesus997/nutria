"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth-utils";
import { foodSchema } from "@/lib/validations/food";
import { slugify } from "@/lib/utils";

async function requireAdmin() {
  const userId = await getAuthUserId();
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (user?.role !== "ADMIN") throw new Error("No autorizado");
  return userId;
}

async function uniqueSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name);
  let slug = base;
  let i = 1;
  while (true) {
    const existing = await prisma.food.findUnique({ where: { slug } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${base}-${i++}`;
  }
}

export async function createFood(formData: FormData) {
  await requireAdmin();

  const parsed = foodSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);

  const slug = await uniqueSlug(parsed.data.name);
  await prisma.food.create({ data: { ...parsed.data, slug } });
  redirect("/admin/alimentos");
}

export async function updateFood(id: string, formData: FormData) {
  await requireAdmin();

  const parsed = foodSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);

  const slug = await uniqueSlug(parsed.data.name, id);
  await prisma.food.update({ where: { id }, data: { ...parsed.data, slug } });
  revalidatePath("/admin/alimentos");
  redirect(`/admin/alimentos/${id}`);
}

export async function deleteFood(id: string) {
  await requireAdmin();
  await prisma.food.delete({ where: { id } });
  revalidatePath("/admin/alimentos");
  redirect("/admin/alimentos");
}

export async function addEquivalent(fromId: string, toId: string) {
  await requireAdmin();
  if (fromId === toId) throw new Error("Un alimento no puede ser equivalente de sí mismo");

  const existing = await prisma.foodEquivalent.findFirst({
    where: { OR: [{ fromId, toId }, { fromId: toId, toId: fromId }] },
  });
  if (existing) throw new Error("Esta equivalencia ya existe");

  await prisma.foodEquivalent.create({ data: { fromId, toId } });
  revalidatePath(`/admin/alimentos/${fromId}`);
}

export async function removeEquivalent(equivalentId: string, foodId: string) {
  await requireAdmin();
  await prisma.foodEquivalent.delete({ where: { id: equivalentId } });
  revalidatePath(`/admin/alimentos/${foodId}`);
}
