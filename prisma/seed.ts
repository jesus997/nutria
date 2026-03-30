import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function main() {
  const turkeyBreast = await prisma.food.upsert({
    where: { id: "food_turkey_breast" },
    update: {},
    create: {
      id: "food_turkey_breast",
      name: "Pechuga de pavo",
      slug: slugify("Pechuga de pavo"),
      servingSize: "1 porción (90g)",
      servingGrams: 90,
      calories: 135,
      protein: 28,
      carbs: 0,
      fat: 2,
      category: "PROTEIN",
    },
  });

  const chickenBreast = await prisma.food.upsert({
    where: { id: "food_chicken_breast" },
    update: {},
    create: {
      id: "food_chicken_breast",
      name: "Pechuga de pollo",
      slug: slugify("Pechuga de pollo"),
      servingSize: "140g",
      servingGrams: 140,
      calories: 165,
      protein: 31,
      carbs: 0,
      fat: 3.6,
      category: "PROTEIN",
    },
  });

  const eggs = await prisma.food.upsert({
    where: { id: "food_eggs_whites" },
    update: {},
    create: {
      id: "food_eggs_whites",
      name: "4 huevos + 3 claras",
      slug: slugify("4 huevos + 3 claras"),
      servingSize: "4 huevos + 3 claras",
      servingGrams: 280,
      calories: 280,
      protein: 28,
      carbs: 2,
      fat: 18,
      category: "PROTEIN",
    },
  });

  const tuna = await prisma.food.upsert({
    where: { id: "food_tuna" },
    update: {},
    create: {
      id: "food_tuna",
      name: "Atún en agua",
      slug: slugify("Atún en agua"),
      servingSize: "1 lata (120g)",
      servingGrams: 120,
      calories: 120,
      protein: 26,
      carbs: 0,
      fat: 1,
      category: "PROTEIN",
    },
  });

  const pairs = [
    [turkeyBreast.id, chickenBreast.id],
    [turkeyBreast.id, eggs.id],
    [turkeyBreast.id, tuna.id],
    [chickenBreast.id, eggs.id],
    [chickenBreast.id, tuna.id],
  ];

  for (const [fromId, toId] of pairs) {
    await prisma.foodEquivalent.upsert({
      where: { fromId_toId: { fromId, toId } },
      update: {},
      create: { fromId, toId },
    });
  }

  console.log("Seed completed.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
