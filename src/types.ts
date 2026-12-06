export type ExcelRow = Record<string, string | number | null>;

export interface VendorProduct {
  sku: string;
  maskedSku: string;
  vendor: string;
  brand: string;
  category: string;
  color: string;
  material: string;
  assembly: string;
  bullets: string[];
  imageUrl: string;
  dimensions: Record<string, string | number>;
}

export interface SalesRecord {
  orderDate: string;
  orderId: string;
  sku: string;
  itemName: string;
  quantity: number;
  price: number;
  amount: number;
  status: string;
  carrier: string;
  vendor: string;
  vendorType: string;
}

export interface WorkbookData {
  products: VendorProduct[];
  sales: SalesRecord[];
}

export interface ProductContent {
  sku: string;
  title: string;
  description: string;
  features: string[];
  attributes: Record<string, string>;
}