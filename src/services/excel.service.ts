
import ExcelJS from "exceljs";
import type {
  ExcelRow,
  VendorProduct,
  SalesRecord,
  WorkbookData,
} from "../types.js";
import { logger } from "../utils/logger.js";

function readRows(sheet: ExcelJS.Worksheet): ExcelRow[] {
  const headers: string[] = [];
  const rows: ExcelRow[] = [];

  sheet.getRow(1).eachCell((cell, index) => {
    headers[index] = cell.text.trim();
  });

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;

    const record: ExcelRow = {};

    headers.forEach((header, index) => {
      const cell = row.getCell(index);
      const value = cell.value;

      record[header] =
        typeof value === "number"
          ? value
          : value instanceof Date
            ? value.toISOString()
            : cell.text.trim() || null;
    });

    rows.push(record);
  });

  return rows;
}

function text(value: unknown): string {
  return String(value ?? "").trim();
}

function numeric(value: unknown): number {
  if (value === null || value === "") return NaN;
  return Number(String(value).replace(/,/g, ""));
}

function parseProduct(row: ExcelRow): VendorProduct {
  const bullets = Array.from(
    { length: 20 },
    (_, index) => text(row[`Bullet ${index + 1}`])
  ).filter(Boolean);

  const dimensions: Record<string, string | number> = {};

  for (const [key, value] of Object.entries(row)) {
    if (
      /^(Ship\s*)?(Weight|Length|Width|Height|Dim)\s*\d+$/i.test(key) &&
      value !== null &&
      text(value) !== "" &&
      Number(value) !== 0
    ) {
      dimensions[key] = value;
    }
  }

  return {
    sku: text(row["SKU"]),
    maskedSku: text(row["Masked SKU"]),
    vendor: text(row["Vendor1 Name"]),
    brand: text(row["Brand"]),
    category: text(row["Category"]),
    color: text(row["Color"]),
    material: text(row["Material Used"]),
    assembly: text(row["Assembly Required"]),
    bullets: [...new Set(bullets)],
    imageUrl: text(row["Image URL 1"]),
    dimensions,
  };
}

function parseSale(row: ExcelRow): SalesRecord {
  return {
    orderDate: text(row["orderDate"]),
    orderId: text(row["orderId"]),
    sku: text(row["Masked SKU"]),
    itemName: text(row["itemName"]),
    quantity: numeric(row["quantity"]),
    price: numeric(row["price"]),
    amount: numeric(row["amount"]),
    status: text(row["orderStatus"]),
    carrier: text(row["shippingCarrier"]) || "Unknown",
    vendor: text(row["Vendor"]),
    vendorType: text(row["vendorType"]),
  };
}

export async function readWorkbook(
  filePath: string
): Promise<WorkbookData> {
  logger.info(`Reading workbook: ${filePath}`);

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const vendorSheet = workbook.getWorksheet("vendor data");
  const salesSheet = workbook.getWorksheet("sales data");

  if (!vendorSheet || !salesSheet) {
    throw new Error("Required worksheets are missing.");
  }

  const products = readRows(vendorSheet)
    .map(parseProduct)
    .filter(product => product.sku);

  const sales = readRows(salesSheet)
    .map(parseSale);

  logger.success(`Vendor products loaded: ${products.length}`);
  logger.success(`Sales records loaded: ${sales.length}`);

  return { products, sales };
}
