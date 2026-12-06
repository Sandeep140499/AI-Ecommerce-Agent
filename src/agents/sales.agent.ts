
import type { SalesRecord } from "../types.js";
import { logger } from "../utils/logger.js";

interface SkuPerformance {
  sku: string;
  itemName: string;
  units: number;
  revenue: number;
  orderLines: number;
  averageSellingPrice: number;
}

const round = (value: number) =>
  Math.round(value * 100) / 100;

export function analyseSales(sales: SalesRecord[]) {
  logger.info("Starting sales analysis");

  const acceptedStatuses = new Set([
    "processed",
    "oj shipping",
  ]);

  const validSales = sales.filter(
    sale =>
      acceptedStatuses.has(sale.status.toLowerCase()) &&
      sale.sku &&
      Number.isFinite(sale.quantity) &&
      Number.isFinite(sale.amount) &&
      sale.quantity > 0 &&
      sale.amount >= 0
  );

  const totalRevenue = round(
    validSales.reduce((sum, sale) => sum + sale.amount, 0)
  );

  const totalUnits = validSales.reduce(
    (sum, sale) => sum + sale.quantity,
    0
  );

  const totalOrders = new Set(
    validSales.map(sale => sale.orderId).filter(Boolean)
  ).size;

  const skuMap = new Map<string, SkuPerformance>();

  const monthlyMap = new Map<
    string,
    { revenue: number; units: number }
  >();

  const carrierMap = new Map<string, number>();

  for (const sale of validSales) {
    const current = skuMap.get(sale.sku) || {
      sku: sale.sku,
      itemName: sale.itemName,
      units: 0,
      revenue: 0,
      orderLines: 0,
      averageSellingPrice: 0,
    };

    current.units += sale.quantity;
    current.revenue += sale.amount;
    current.orderLines += 1;

    skuMap.set(sale.sku, current);

    const month = /^\d{4}-\d{2}/.test(sale.orderDate)
      ? sale.orderDate.slice(0, 7)
      : "Unknown";

    const monthly = monthlyMap.get(month) || {
      revenue: 0,
      units: 0,
    };

    monthly.revenue += sale.amount;
    monthly.units += sale.quantity;

    monthlyMap.set(month, monthly);

    const carrier =
      !sale.carrier ||
      /not mapped|unknown/i.test(sale.carrier)
        ? "Unknown"
        : sale.carrier;

    carrierMap.set(
      carrier,
      (carrierMap.get(carrier) || 0) + 1
    );
  }

  const skuPerformance = [...skuMap.values()].map(item => ({
    ...item,
    revenue: round(item.revenue),
    averageSellingPrice: round(item.revenue / item.units),
  }));

  const topPerforming = [...skuPerformance]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  const lowPerforming = [...skuPerformance]
    .sort((a, b) => a.units - b.units || a.revenue - b.revenue)
    .slice(0, 10);

  const allSkus = [...new Set(
    sales.map(sale => sale.sku).filter(Boolean)
  )];

  const nonMovingSkus = allSkus.filter(
    sku => !skuMap.has(sku)
  );

  const monthlySales = [...monthlyMap.entries()]
    .map(([month, data]) => ({
      month,
      revenue: round(data.revenue),
      units: data.units,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const carrierDistribution = [...carrierMap.entries()]
    .map(([carrier, orderLines]) => ({
      carrier,
      orderLines,
    }))
    .sort((a, b) => b.orderLines - a.orderLines);

  const statusDistribution: Record<string, number> = {};

  for (const sale of sales) {
    const status = sale.status || "Unknown";

    statusDistribution[status] =
      (statusDistribution[status] || 0) + 1;
  }

  const top10Revenue = topPerforming.reduce(
    (sum, item) => sum + item.revenue,
    0
  );

  const top10Contribution = totalRevenue
    ? round((top10Revenue / totalRevenue) * 100)
    : 0;

  const bestMonth = [...monthlySales]
    .filter(item => item.month !== "Unknown")
    .sort((a, b) => b.revenue - a.revenue)[0];

  const unknownCarrierLines = carrierMap.get("Unknown") || 0;

  const insights = [
    `The top 10 SKUs contribute ${top10Contribution}% of total qualifying sales revenue.`,

    bestMonth
      ? `${bestMonth.month} recorded the highest monthly revenue of ${bestMonth.revenue}.`
      : "No valid monthly sales period was identified.",

    `${nonMovingSkus.length} observed SKUs have no qualifying sales. Review their order status and demand before replenishment.`,

    `${unknownCarrierLines} qualifying order lines have unmapped carriers. Improving carrier mapping would strengthen fulfilment reporting.`,

    `${sales.length - validSales.length} order lines were excluded from the main sales calculation. Review cancellation, pending and invalid records separately.`,
  ];

  const result = {
    summary: {
      totalRevenue,
      totalUnits,
      totalOrders,
      totalOrderLines: sales.length,
      includedOrderLines: validSales.length,
      excludedOrderLines: sales.length - validSales.length,
      distinctObservedSkus: allSkus.length,
      activeSkus: skuPerformance.length,
      nonMovingSkuCount: nonMovingSkus.length,
      averageOrderValue: totalOrders
        ? round(totalRevenue / totalOrders)
        : 0,
    },

    topPerforming,
    lowPerforming,
    nonMovingSkus,
    monthlySales,
    carrierDistribution,
    statusDistribution,
    skuPerformance,
    insights,

    assumptions: [
      "Processed and OJ Shipping orders are included.",
      "Cancelled and Pending orders are excluded.",
      "OJ Shipping is provisionally treated as a valid sale.",
      "Invalid quantities and negative amounts are excluded.",
      "Revenue is calculated from the amount column.",
      "Currency is not assumed because the source does not explicitly specify it.",
      "Unmapped carriers are grouped under Unknown.",
      "Non-moving SKUs mean observed sales SKUs with no qualifying sales, not unsold inventory.",
      "Vendor and sales sheets are analysed independently because their SKUs do not overlap.",
    ],
  };

  logger.success("Sales analysis completed");

  return result;
}
