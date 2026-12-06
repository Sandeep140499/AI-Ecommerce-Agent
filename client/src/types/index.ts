


export interface AgentError {
  sku: string;
  error: string;
}


export interface Product {
  sku: string;
  title: string;
  description: string;
  features: string[];
  attributes: Record<string, string | number>;
}

export interface ProductResponse {
  totalProducts: number;
  successful: number;
  failed: number;
  products: Product[];
  errors: AgentError[];
}

// ========================================
// COMPETITOR RESEARCH
// ========================================

export interface Competitor {
  productName: string;
  marketplace: string;
  price: number;
  currency: string;
  sourceUrl: string;
  priceEvidence: string;
  insight: string;
  ourActualPrice: number | null;
  assumedReferencePrice: number | null;
  priceDifference: number | null;
}

export interface SearchSource {
  title: string;
  url: string;
  content: string;
  score: number;
}

export interface CompetitorResult {
  sku: string;
  query: string;
  researchedAt: string;
  status: string;
  referencePrice: number | null;
  referencePriceMethod: string;
  competitors: Competitor[];
  sources: SearchSource[];
}

export interface CompetitorResponse {
  selectedProducts: number;
  productsWithMatches: number;
  results: CompetitorResult[];
  errors: AgentError[];
  assumptions: string[];
}

// ========================================
// SALES ANALYTICS
// ========================================

export interface SalesItem {
  sku: string;
  itemName: string;
  units: number;
  revenue: number;
  orderLines: number;
  averageSellingPrice: number;
}

export interface SalesSummary {
  totalRevenue: number;
  totalUnits: number;
  totalOrders: number;
  totalOrderLines: number;
  includedOrderLines: number;
  excludedOrderLines: number;
  distinctObservedSkus: number;
  activeSkus: number;
  nonMovingSkuCount: number;
  averageOrderValue: number;
}

export interface SalesResponse {
  summary: SalesSummary;

  topPerforming: SalesItem[];
  lowPerforming: SalesItem[];
  skuPerformance: SalesItem[];

  nonMovingSkus: string[];

  monthlySales: {
    month: string;
    revenue: number;
    units: number;
  }[];

  carrierDistribution: {
    carrier: string;
    orderLines: number;
  }[];

  statusDistribution: Record<string, number>;

  insights: string[];
  assumptions: string[];
}

// ========================================
// LIFESTYLE IMAGES
// ========================================

export interface GeneratedImage {
  sku: string;
  sourceImage: string;
  generatedImage: string;
  model: string;
  generatedAt: string;
}

export type ImageResult = GeneratedImage;

export interface ImageResponse {
  totalAvailableProducts: number;
  selectedProducts: number;
  successful: number;
  failed: number;
  images: GeneratedImage[];
  errors: AgentError[];
  assumptions: string[];
}

// ========================================
// EXECUTION SUMMARY
// ========================================

export interface ExecutionResponse {
  completedAt: string;
  status: string;
  testMode: boolean;

  totalVendorProducts: number;
  totalSalesRecords: number;

  sales: SalesSummary | null;

  content: {
    successful: number;
    failed: number;
  };

  competitors: {
    selected: number;
    matched: number;
  };

  images: {
    selected: number;
    successful: number;
    failed: number;
  };

  excelReport?: {
    generated: boolean;
    path: string | null;
  };

  errors: string[];
}
