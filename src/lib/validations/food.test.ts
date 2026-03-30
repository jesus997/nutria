import { describe, it, expect } from "vitest";
import { foodSchema } from "./food";

describe("foodSchema", () => {
  it("validates a complete food", () => {
    const result = foodSchema.safeParse({
      name: "Pechuga de pollo",
      servingSize: "140g",
      servingGrams: 140,
      calories: 165,
      protein: 31,
      carbs: 0,
      fat: 3.6,
      category: "PROTEIN",
    });
    expect(result.success).toBe(true);
  });

  it("validates a minimal food (only required fields)", () => {
    const result = foodSchema.safeParse({
      name: "Espinacas",
      servingSize: "1 taza",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = foodSchema.safeParse({ name: "", servingSize: "100g" });
    expect(result.success).toBe(false);
  });

  it("coerces numeric strings", () => {
    const result = foodSchema.safeParse({
      name: "Atún",
      servingSize: "1 lata",
      calories: "120",
      protein: "26",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.calories).toBe(120);
      expect(result.data.protein).toBe(26);
    }
  });

  it("treats empty string numerics as undefined", () => {
    const result = foodSchema.safeParse({
      name: "Atún",
      servingSize: "1 lata",
      calories: "",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.calories).toBeUndefined();
  });
});
