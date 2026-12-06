
import {
  describe,
  it,
  expect,
  beforeAll,
} from "vitest";

import { analyseSales } from "../src/agents/sales.agent.js";
import { readWorkbook } from "../src/services/excel.service.js";
import { config } from "../src/config.js";

describe("Sales Analysis Agent", () => {
  let result: ReturnType<typeof analyseSales>;

  beforeAll(async () => {
    const workbook = await readWorkbook(
      config.inputFile
    );

    result = analyseSales(workbook.sales);
  }, 30000);

  it("calculates total revenue correctly", () => {
    expect(
      result.summary.totalRevenue
    ).toBeCloseTo(2667260.23, 2);
  });

  it("calculates total units correctly", () => {
    expect(
      result.summary.totalUnits
    ).toBe(12281);
  });

  it("calculates total orders correctly", () => {
    expect(
      result.summary.totalOrders
    ).toBe(9950);
  });

  it("excludes non-qualifying order lines", () => {
    expect(
      result.summary.excludedOrderLines
    ).toBe(474);
  });

  it("includes qualifying order lines", () => {
    expect(
      result.summary.includedOrderLines
    ).toBe(10218);
  });

  it("reconciles included and excluded records", () => {
    expect(
      result.summary.includedOrderLines +
      result.summary.excludedOrderLines
    ).toBe(result.summary.totalOrderLines);
  });

  it("identifies SKUs without qualifying sales", () => {
    expect(
      result.summary.nonMovingSkuCount
    ).toBe(152);
  });

  it("returns top 10 performing products", () => {
    expect(
      result.topPerforming
    ).toHaveLength(10);
  });

  it("returns low performing products", () => {
    expect(
      result.lowPerforming
    ).toHaveLength(10);
  });

  it("generates five business insights", () => {
    expect(result.insights).toHaveLength(5);
  });

  it("sorts top products by descending revenue", () => {
    const revenues = result.topPerforming.map(
      product => product.revenue
    );

    expect(revenues).toEqual(
      [...revenues].sort((a, b) => b - a)
    );
  });
});
