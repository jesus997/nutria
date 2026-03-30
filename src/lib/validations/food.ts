import { z } from "zod";

export const foodSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  servingSize: z.string().min(1, "La porción es requerida"),
  servingGrams: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().optional()
  ),
  calories: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().min(0).optional()
  ),
  protein: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().min(0).optional()
  ),
  carbs: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().min(0).optional()
  ),
  fat: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().min(0).optional()
  ),
  category: z.enum([
    "PROTEIN", "CARBOHYDRATE", "FAT", "VEGETABLE",
    "FRUIT", "DAIRY", "LEGUME", "OTHER",
  ]).optional(),
});

export type FoodInput = z.infer<typeof foodSchema>;
