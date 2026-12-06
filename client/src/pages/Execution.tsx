
import {
  Activity,
  Database,
  Package,
  Search,
  Image as ImageIcon,
  FileText,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";

import useApi from "../hooks/useApi";
import { getExecution } from "../services/api";
import type { ExecutionResponse } from "../types";

export default function Execution() {
  const { data, loading, error, reload } =
    useApi<ExecutionResponse>(getExecution);

  if (loading) return <Loading />;

  if (error || !data) {
    return (
      <ErrorState
        message={error || "Execution data unavailable"}
        retry={reload}
      />
    );
  }

  const errors = data.errors || [];

  const steps = [
    {
      name: "Excel Ingestion",
      icon: Database,
      description: `${data.totalVendorProducts} vendor products and ${data.totalSalesRecords.toLocaleString()} sales records loaded`,
      status: "Completed",
    },
    {
      name: "Sales Analysis Agent",
      icon: BarChart3,
      description: "Sales metrics, product performance and business insights",
      status: errors.some((item) =>
        item.startsWith("Sales:")
      )
        ? "Failed"
        : "Completed",
    },
    {
      name: "Product Content Agent",
      icon: Package,
      description: `${data.content.successful} successful, ${data.content.failed} failed`,
      status:
        data.content.failed > 0
          ? data.content.successful > 0
            ? "Partial"
            : "Failed"
          : data.content.successful > 0
            ? "Completed"
            : "No results",
    },
    {
      name: "Competitor Research Agent",
      icon: Search,
      description: `${data.competitors.matched} of ${data.competitors.selected} selected SKUs with matches`,
      status: errors.some((item) =>
        item.startsWith("Competitor")
      )
        ? "Completed with errors"
        : "Research completed",
    },
    {
      name: "Lifestyle Image Agent",
      icon: ImageIcon,
      description: `${data.images.successful} generated, ${data.images.failed} failed`,
      status:
        data.images.failed > 0
          ? data.images.successful > 0
            ? "Partial"
            : "Failed"
          : data.images.successful > 0
            ? "Completed"
            : "No results",
    },
    {
      name: "Execution Report",
      icon: FileText,
      description: "Final workflow execution summary saved",
      status: "Completed",
    },
  ];

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Execution Logs"
        description="Monitor AI workflow performance and execution results."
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <StatCard
          title="Vendor Products"
          value={data.totalVendorProducts}
          icon={Package}
          description="Products loaded"
        />

        <StatCard
          title="Sales Records"
          value={data.totalSalesRecords.toLocaleString()}
          icon={Database}
          description="Records loaded"
        />

        <StatCard
          title="Recorded Errors"
          value={errors.length}
          icon={AlertCircle}
          description="Workflow execution errors"
        />
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6 mb-8">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-50 p-3 rounded-xl">
              <Activity
                size={28}
                className="text-indigo-600"
              />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Latest Workflow Status
              </p>

              <h2 className="text-xl font-bold capitalize mt-1">
                {data.status.replaceAll("_", " ")}
              </h2>
            </div>
          </div>

          <span
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              data.status === "completed"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {data.testMode ? "Test Mode" : "Full Execution"}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-5 text-sm text-slate-500">
          <Clock size={16} />

          Completed at:{" "}
          {new Date(data.completedAt).toLocaleString()}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 mb-8">
        <h2 className="font-semibold text-lg">
          LangGraph Workflow
        </h2>

        <p className="text-sm text-slate-500 mt-1 mb-8">
          Sequential multi-agent execution pipeline
        </p>

        <div className="space-y-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            const completed =
              step.status === "Completed" ||
              step.status === "Research completed";

            return (
              <div key={step.name}>
                <div className="flex flex-wrap items-center gap-4 border border-slate-200 rounded-xl p-5">
                  <div className="bg-indigo-50 p-3 rounded-xl">
                    <Icon
                      size={24}
                      className="text-indigo-600"
                    />
                  </div>

                  <div className="flex-1 min-w-48">
                    <p className="text-xs text-slate-400">
                      STEP {String(index + 1).padStart(2, "0")}
                    </p>

                    <h3 className="font-semibold mt-1">
                      {step.name}
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      {step.description}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                      completed
                        ? "bg-emerald-50 text-emerald-700"
                        : step.status === "Failed"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {step.status}
                  </span>
                </div>

                {index < steps.length - 1 && (
                  <div className="h-5 w-px bg-slate-300 mx-auto" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-semibold text-lg mb-5">
          Execution Errors
        </h2>

        {!errors.length ? (
          <div className="flex items-center gap-3 bg-emerald-50 text-emerald-700 rounded-xl p-5">
            <CheckCircle2 size={22} />
            No errors recorded.
          </div>
        ) : (
          <div className="space-y-3">
            {errors.map((item, index) => (
              <details
                key={index}
                className="border border-red-100 bg-red-50 rounded-xl p-4"
              >
                <summary className="cursor-pointer text-sm font-medium text-red-800 break-all">
                  Error {index + 1}:{" "}
                  {item.length > 150
                    ? `${item.slice(0, 150)}...`
                    : item}
                </summary>

                <pre className="mt-4 text-xs text-slate-700 whitespace-pre-wrap break-all max-h-72 overflow-auto">
                  {item}
                </pre>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
