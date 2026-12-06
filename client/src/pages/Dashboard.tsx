
import { useEffect, useState } from "react";

import {
  Wallet,
  ShoppingCart,
  Package,
  ChartColumn,
  Download,
  RefreshCw,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import StatCard from "../components/StatCard";
import { getDashboard } from "../services/api";

interface DashboardData {
  sales: {
    totalRevenue: number;
    totalOrders: number;
    totalUnits: number;
  };
  execution: {
    status: string;
    totalVendorProducts: number;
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
  };
  monthlySales: {
    month: string;
    revenue: number;
    units: number;
  }[];
  insights: string[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const result = await getDashboard();
      setData(result);
    } catch {
      setError("Unable to connect to the backend API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-10">
        <p className="text-red-600">{error}</p>
        <button
          onClick={loadDashboard}
          className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  const { sales, execution, monthlySales, insights } = data;

  const agents = [
    {
      name: "Product Content",
      completed: execution.content.successful,
      total: execution.totalVendorProducts,
    },
    {
      name: "Competitor Research — SKUs with matches",
      completed: execution.competitors.matched,
      total: execution.competitors.selected,
    },
    {
      name: "Lifestyle Images",
      completed: execution.images.successful,
      total: execution.images.selected,
    },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Overview
          </h1>
          <p className="text-slate-500 mt-1">
            AI-powered e-commerce intelligence dashboard
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadDashboard}
            className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-lg"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <a
            href="/api/reports/download/AI_Ecommerce_Report.xlsx"
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg"
          >
            <Download size={17} />
            Download Report
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Revenue"
          value={sales.totalRevenue.toLocaleString("en-US", {
            maximumFractionDigits: 2,
          })}
          icon={Wallet}
          description="Currency unspecified in source"
        />

        <StatCard
          title="Total Orders"
          value={sales.totalOrders.toLocaleString()}
          icon={ShoppingCart}
          description="Qualifying orders"
        />

        <StatCard
          title="Products Generated"
          value={`${execution.content.successful}/${execution.totalVendorProducts}`}
          icon={Package}
          description="AI-generated product listings"
        />

        <StatCard
          title="Units Sold"
          value={sales.totalUnits.toLocaleString()}
          icon={ChartColumn}
          description="Qualifying sales units"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-6">
            Monthly Sales Revenue
          </h2>

          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={monthlySales}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="revenue"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-6">
            Agent Performance
          </h2>

          <div className="space-y-6">
            {agents.map((agent) => {
              const percentage = agent.total
                ? Math.round(
                    (agent.completed / agent.total) * 100
                  )
                : 0;

              return (
                <div key={agent.name}>
                  <div className="flex justify-between text-sm mb-2 gap-2">
                    <span>{agent.name}</span>
                    <span className="font-semibold">
                      {agent.completed}/{agent.total}
                    </span>
                  </div>

                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500">
              Workflow Status
            </p>
            <p className="font-semibold mt-1 capitalize">
              {execution.status.replaceAll("_", " ")}
            </p>
          </div>
        </section>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-5">
          Business Insights
        </h2>

        <div className="space-y-3">
          {insights.map((insight, index) => (
            <div
              key={index}
              className="flex gap-4 bg-slate-50 rounded-xl p-4"
            >
              <span className="text-indigo-600 font-bold">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="text-sm text-slate-700">
                {insight}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
