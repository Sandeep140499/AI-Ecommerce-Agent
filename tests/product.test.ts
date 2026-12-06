
import { describe, it, expect } from "vitest";
import { productContentSchema } from "../src/schemas/product.schema.js";

const validProduct = {
  title: "Modern Black Power Reclining Chair",
  description:
    "A comfortable power reclining chair designed for modern living spaces.",
  features: [
    "Power reclining mechanism",
    "Comfortable padded seating",
    "Modern black finish",
    "Supportive backrest design",
    "Suitable for living rooms",
  ],
};

describe("Product Content Validation", () => {
  it("accepts valid product content", () => {
    expect(
      productContentSchema.safeParse(validProduct).success
    ).toBe(true);
  });

  it("rejects an empty title", () => {
    expect(
      productContentSchema.safeParse({
        ...validProduct,
        title: "",
      }).success
    ).toBe(false);
  });

  it("rejects fewer than five features", () => {
    expect(
      productContentSchema.safeParse({
        ...validProduct,
        features: ["Single feature"],
      }).success
    ).toBe(false);
  });

  it("rejects more than five features", () => {
    expect(
      productContentSchema.safeParse({
        ...validProduct,
        features: [
          ...validProduct.features,
          "Extra feature",
        ],
      }).success
    ).toBe(false);
  });

  it("rejects an empty description", () => {
    expect(
      productContentSchema.safeParse({
        ...validProduct,
        description: "",
      }).success
    ).toBe(false);
  });
});
