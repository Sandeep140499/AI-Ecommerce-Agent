

import { useState } from "react";

import {
  Wallet,
  ShoppingCart,
  Package,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  RefreshCw,
  Search,
  AlertCircle,
} from "lucide-react";

import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import DataTable from "../components/DataTable";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";

import useApi from "../hooks/useApi";
import { getSales } from "../services/api";

import type {
  SalesResponse,
  SalesItem,
} from "../types";


const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);

const formatCompact = (value: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

const columns = [
  {
    header: "SKU",
    render: (row: SalesItem) => (
      <span className="font-medium text-indigo-600">
        {row.sku}
      </span>
    ),
  },
  {
    header: "Product Name",
    render: (row: SalesItem) => (
      <span className="font-medium">
        {row.itemName}
      </span>
    ),
  },
  {
    header: "Units Sold",
    render: (row: SalesItem) =>
      formatNumber(row.units),
  },
  {
    header: "Revenue",
    render: (row: SalesItem) =>
      formatNumber(row.revenue),
  },
  {
    header: "Average Price",
    render: (row: SalesItem) =>
      formatNumber(row.averageSellingPrice),
  },
  {
    header: "Order Lines",
    render: (row: SalesItem) =>
      formatNumber(row.orderLines),
  },
];

export default function Sales() {
  const { data, loading, error, reload } =
    useApi<SalesResponse>(getSales);

  const [search, setSearch] = useState("");

  const [activeTab, setActiveTab] = useState<
    "top" | "low" | "all"
  >("top");

  const [page, setPage] = useState(1);

  const pageSize = 15;

  if (loading) return <Loading />;

  if (error || !data) {
    return (
      <ErrorState
        message={error || "Sales data unavailable"}
        retry={reload}
      />
    );
  }

  const summary = data.summary;

  const selectedProducts =
    activeTab === "top"
      ? data.topPerforming
      : activeTab === "low"
        ? data.lowPerforming
        : data.skuPerformance || [];

  const filteredProducts = selectedProducts.filter(
    (product) =>
      `${product.sku} ${product.itemName}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const statusData = Object.entries(
    data.statusDistribution || {}
  ).map(([status, count]) => ({
    status,
    count,
  }));

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Sales Analytics"
        description="Monitor sales performance, product demand and business trends."
        actions={
          <button
            onClick={() => void reload()}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        }
      />

      {/* KPI Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard
          title="Total Revenue"
          value={formatNumber(summary.totalRevenue)}
          icon={Wallet}
          description="Currency unspecified in source"
        />

        <StatCard
          title="Total Orders"
          value={formatNumber(summary.totalOrders)}
          icon={ShoppingCart}
          description="Qualifying orders"
        />

        <StatCard
          title="Units Sold"
          value={formatNumber(summary.totalUnits)}
          icon={Package}
          description="Qualifying sales units"
        />

        <StatCard
          title="Average Order Value"
          value={formatNumber(summary.averageOrderValue)}
          icon={TrendingUp}
          description="Revenue per qualifying order"
        />
      </div>

      {/* Revenue and Units Charts */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold mb-2">
            Monthly Revenue
          </h2>

          <p className="text-xs text-slate-500 mb-6">
            Revenue generated during each month
          </p>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlySales}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  tickFormatter={formatCompact}
                  tick={{ fontSize: 12 }}
                />

                <Tooltip />

                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold mb-2">
            Monthly Units Sold
          </h2>

          <p className="text-xs text-slate-500 mb-6">
            Product demand across the reporting period
          </p>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlySales}>
                <defs>
                  <linearGradient
                    id="unitsGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#6366f1"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="#6366f1"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  tickFormatter={formatCompact}
                  tick={{ fontSize: 12 }}
                />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="units"
                  name="Units Sold"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  fill="url(#unitsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Inventory Performance */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <StatCard
          title="Observed SKUs"
          value={formatNumber(summary.distinctObservedSkus)}
          icon={Package}
          description="Distinct SKUs in sales records"
        />

        <StatCard
          title="Active SKUs"
          value={formatNumber(summary.activeSkus)}
          icon={TrendingUp}
          description="Products with qualifying sales"
        />

        <StatCard
          title="Non-Moving SKU Proxy"
          value={formatNumber(summary.nonMovingSkuCount)}
          icon={TrendingDown}
          description="Observed SKUs without qualifying sales"
        />
      </div>

      {/* Product Performance Table */}

      <section className="bg-white border border-slate-200 rounded-xl p-6 mb-8">
        <h2 className="font-semibold text-lg">
          Product Performance
        </h2>

        <p className="text-sm text-slate-500 mt-1 mb-6">
          Compare individual product sales and revenue.
        </p>

        <div className="flex flex-wrap gap-2 mb-5">
          {[
            { id: "top", label: "Top Performing" },
            { id: "low", label: "Low Performing" },
            { id: "all", label: "All Active SKUs" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(
                  tab.id as "top" | "low" | "all"
                );
                setPage(1);
              }}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-4 py-3 mb-5">
          <Search size={18} className="text-slate-400" />

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search SKU or product name..."
            className="w-full outline-none text-sm"
          />
        </div>

        <DataTable<SalesItem>
          columns={columns}
          rows={visibleProducts}
        />

        <div className="flex flex-wrap items-center justify-between gap-4 mt-5">
          <p className="text-sm text-slate-500">
            {filteredProducts.length} matching products
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-600">
              {currentPage} / {totalPages}
            </span>

            <button
              disabled={currentPage >= totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* Order Status and Carrier Distribution */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold mb-6">
            Order Status Distribution
          </h2>

          <div className="space-y-5">
            {statusData.map((item) => {
              const percentage =
                summary.totalOrderLines > 0
                  ? (item.count / summary.totalOrderLines) * 100
                  : 0;

              return (
                <div key={item.status}>
                  <div className="flex justify-between text-sm mb-2">
                    <span>{item.status}</span>
                    <span className="font-medium">
                      {formatNumber(item.count)}
                    </span>
                  </div>

                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{
                        width: `${Math.min(100, percentage)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold mb-6">
            Shipping Carrier Distribution
          </h2>

          <div className="space-y-5">
            {(data.carrierDistribution || [])
              .slice()
              .sort((a, b) => b.orderLines - a.orderLines)
              .slice(0, 8)
              .map((item) => {
                const percentage =
                  summary.includedOrderLines > 0
                    ? (item.orderLines /
                        summary.includedOrderLines) * 100
                    : 0;

                return (
                  <div key={item.carrier}>
                    <div className="flex justify-between text-sm mb-2">
                      <span>{item.carrier}</span>

                      <span className="font-medium">
                        {formatNumber(item.orderLines)}
                      </span>
                    </div>

                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{
                          width: `${Math.min(100, percentage)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      </div>

      {/* Business Insights */}

      <section className="bg-white border border-slate-200 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Lightbulb
            size={22}
            className="text-indigo-600"
          />

          <h2 className="font-semibold text-lg">
            Business Insights
          </h2>
        </div>

        <div className="space-y-3">
          {data.insights.map((insight, index) => (
            <div
              key={index}
              className="flex items-start gap-4 bg-slate-50 rounded-lg p-4"
            >
              <span className="font-bold text-indigo-600 text-sm">
                {String(index + 1).padStart(2, "0")}
              </span>

              <p className="text-sm text-slate-700">
                {insight}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Analysis Assumptions */}

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <AlertCircle
            size={20}
            className="text-amber-500"
          />

          <h2 className="font-semibold">
            Analysis Methodology & Assumptions
          </h2>
        </div>

        <ul className="list-disc pl-5 space-y-3 text-sm text-slate-600">
          {data.assumptions.map((assumption, index) => (
            <li key={index}>{assumption}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
