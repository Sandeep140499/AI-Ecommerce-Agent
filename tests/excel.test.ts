
import {
  describe,
  it,
  expect,
  beforeAll,
} from "vitest";

import { readWorkbook } from "../src/services/excel.service.js";
import { config } from "../src/config.js";
import type { WorkbookData } from "../src/types.js";

describe("Excel Workbook Ingestion", () => {
  let data: WorkbookData;

  beforeAll(async () => {
    data = await readWorkbook(config.inputFile);
  }, 30000);

  it("loads all 25 vendor products", () => {
    expect(data.products).toHaveLength(25);
  });

  it("loads all 10692 sales records", () => {
    expect(data.sales).toHaveLength(10692);
  });

  it("extracts product SKU correctly", () => {
    expect(data.products[0].sku).toBe("BM349936");
  });

  it("extracts product image URL", () => {
    expect(data.products[0].imageUrl)
      .toMatch(/^https:\/\//);
  });

  it("extracts product bullet points", () => {
    expect(
      data.products[0].bullets.length
    ).toBeGreaterThan(0);
  });

  it("loads unique vendor SKUs", () => {
    const skus = data.products.map(
      product => product.sku
    );

    expect(new Set(skus).size).toBe(25);
  });
});
