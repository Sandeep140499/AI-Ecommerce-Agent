
import ExcelJS from "exceljs";
import { mkdir } from "node:fs/promises";
import path from "node:path";

import { config } from "../config.js";
import type { WorkflowState } from "../graph/state.js";

type ReportRow = Record<string, unknown>;

function formatValue(value: unknown): string | number | boolean {
  if (value === null || value === undefined) {
    return "N/A";
  }

  if (
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function addSheet(
  workbook: ExcelJS.Workbook,
  name: string,
  rows: ReportRow[]
) {
  const sheet = workbook.addWorksheet(name);

  if (!rows.length) {
    sheet.addRow(["No records available"]);
    return;
  }

  const headers = [
    ...new Set(rows.flatMap(row => Object.keys(row))),
  ];

  sheet.columns = headers.map(header => ({
    header,
    key: header,
    width: 24,
  }));

  for (const row of rows) {
    sheet.addRow(
      headers.map(header => formatValue(row[header]))
    );
  }

  const header = sheet.getRow(1);

  header.height = 28;

  header.eachCell(cell => {
    cell.font = {
      bold: true,
      color: { argb: "FFFFFFFF" },
      size: 11,
    };

    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF17365D" },
    };

    cell.alignment = {
      vertical: "middle",
      wrapText: true,
    };
  });

  sheet.views = [
    {
      state: "frozen",
      ySplit: 1,
    },
  ];

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: headers.length },
  };

  sheet.eachRow((row, index) => {
    if (index === 1) return;

    row.alignment = {
      vertical: "top",
      wrapText: true,
    };

    if (index % 2 === 0) {
      row.eachCell(cell => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFF0F4F8" },
        };
      });
    }
  });

  sheet.columns.forEach(column => {
    let width = 16;

    column.eachCell?.(
      { includeEmpty: false },
      cell => {
        width = Math.max(
          width,
          String(cell.value ?? "").length + 2
        );
      }
    );

    column.width = Math.min(width, 65);
  });

  return sheet;
}

export async function generateExcelReport(
  state: WorkflowState
) {
  const workbook = new ExcelJS.Workbook();

  workbook.creator = "Sandeep Kumar Chaurasiya";
  workbook.created = new Date();

  const sales = state.salesResult;
  const content = state.contentResult;
  const competitors = state.competitorResult;
  const images = state.imageResult;

  addSheet(workbook, "Executive Summary", [
    {
      Metric: "Execution status",
      Value: state.errors.length
        ? "Completed with errors"
        : "Completed",
    },
    {
      Metric: "Vendor products",
      Value: state.workbook.products.length,
    },
    {
      Metric: "Sales records",
      Value: state.workbook.sales.length,
    },
    {
      Metric: "Products generated",
      Value: content?.successful ?? 0,
    },
    {
      Metric: "Competitor SKUs matched",
      Value: competitors?.productsWithMatches ?? 0,
    },
    {
      Metric: "Lifestyle images generated",
      Value: images?.successful ?? 0,
    },
    {
      Metric: "Total qualifying revenue",
      Value: sales?.summary.totalRevenue,
    },
    {
      Metric: "Total units sold",
      Value: sales?.summary.totalUnits,
    },
    {
      Metric: "Test mode",
      Value: state.testMode,
    },
    {
      Metric: "Generated at",
      Value: new Date().toISOString(),
    },
  ]);

  addSheet(
    workbook,
    "Product Content",
    (content?.products ?? []).map(product => ({
      SKU: product.sku,
      Title: product.title,
      Description: product.description,
      "Feature 1": product.features[0],
      "Feature 2": product.features[1],
      "Feature 3": product.features[2],
      "Feature 4": product.features[3],
      "Feature 5": product.features[4],
      ...product.attributes,
    }))
  );

  addSheet(
    workbook,
    "Competitor Research",
    (competitors?.results ?? []).flatMap(result => {
      if (!result.competitors.length) {
        return [{
          SKU: result.sku,
          Status: result.status,
          "Search Query": result.query,
        }];
      }

      return result.competitors.map(item => ({
        SKU: result.sku,
        Status: result.status,
        "Search Query": result.query,
        "Competitor Product": item.productName,
        Marketplace: item.marketplace,
        "Competitor Price": item.price,
        Currency: item.currency,
        "Our Actual Price": item.ourActualPrice,
        "Assumed Reference Price":
          item.assumedReferencePrice,
        "Price Difference": item.priceDifference,
        "Reference Method":
          result.referencePriceMethod,
        Insight: item.insight,
        "Source URL": item.sourceUrl,
        "Price Evidence": item.priceEvidence,
        "Research Date": result.researchedAt,
      }));
    })
  );

  addSheet(
    workbook,
    "Sales Summary",
    Object.entries(sales?.summary ?? {}).map(
      ([metric, value]) => ({
        Metric: metric,
        Value: value,
      })
    )
  );

  addSheet(
    workbook,
    "Top Performing SKUs",
    (sales?.topPerforming ?? []).map(item => ({
      ...item,
    }))
  );

  addSheet(
    workbook,
    "Low Performing SKUs",
    (sales?.lowPerforming ?? []).map(item => ({
      ...item,
    }))
  );

addSheet(
  workbook,
  "Non Moving SKUs",
  (sales?.nonMovingSkus ?? []).map(sku => ({
    SKU: sku,
    Status: "No qualifying sales",
  }))
);

  addSheet(
    workbook,
    "Monthly Sales",
    (sales?.monthlySales ?? []).map(item => ({
      ...item,
    }))
  );

  addSheet(
    workbook,
    "Business Insights",
    (sales?.insights ?? []).map((insight, index) => ({
      Number: index + 1,
      Insight: insight,
    }))
  );

  const imageRows: ReportRow[] = [
    ...(images?.images ?? []).map(item => ({
      SKU: item.sku,
      Status: "Generated",
      "Source Image": item.sourceImage,
      "Generated Image": item.generatedImage,
      Model: item.model,
    })),

    ...(images?.errors ?? []).map(item => ({
      SKU: item.sku,
      Status: "Failed",
      Error: item.error.slice(0, 3000),
    })),
  ];

  addSheet(
    workbook,
    "Image Generation",
    imageRows
  );

  addSheet(workbook, "Assumptions and Errors", [
    ...(sales?.assumptions ?? []).map(text => ({
      Module: "Sales",
      Type: "Assumption",
      Detail: text,
    })),

    ...(competitors?.assumptions ?? []).map(text => ({
      Module: "Competitors",
      Type: "Assumption",
      Detail: text,
    })),

    ...(images?.assumptions ?? []).map(text => ({
      Module: "Images",
      Type: "Assumption",
      Detail: text,
    })),

    ...state.errors.map(error => ({
      Module: "Workflow",
      Type: "Error",
      Detail: error.slice(0, 3000),
    })),
  ]);

  await mkdir(config.outputDir, {
    recursive: true,
  });

  const outputPath = path.join(
    config.outputDir,
    "AI_Ecommerce_Report.xlsx"
  );

  await workbook.xlsx.writeFile(outputPath);

  return outputPath;
}
