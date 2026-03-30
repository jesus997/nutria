import { FoodCategory } from "@prisma/client";

export const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  PROTEIN: "Proteína",
  CARBOHYDRATE: "Carbohidrato",
  FAT: "Grasa",
  VEGETABLE: "Verdura",
  FRUIT: "Fruta",
  DAIRY: "Lácteo",
  LEGUME: "Leguminosa",
  OTHER: "Otro",
};
