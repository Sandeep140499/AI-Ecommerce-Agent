
import { useState } from "react";

import {
  FileSpreadsheet,
  FileJson,
  Download,
  Package,
  Search,
  BarChart3,
  Image as ImageIcon,
  Activity,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import api from "../services/api";

const reports = [
  {
    title: "Product Content",
    filename: "products.json",
    description:
      "Generated product titles, descriptions, features and attributes.",
    icon: Package,
  },
  {
    title: "Competitor Research",
    filename: "competitors.json",
    description:
      "Comparable products, market prices, source URLs and insights.",
    icon: Search,
  },
  {
    title: "Sales Analysis",
    filename: "sales_analysis.json",
    description:
      "Sales metrics, monthly trends and product performance.",
    icon: BarChart3,
  },
  {
    title: "Lifestyle Images",
    filename: "image_results.json",
    description:
      "Generated image metadata, source images and generation errors.",
    icon: ImageIcon,
  },
  {
    title: "Execution Summary",
    filename: "execution_summary.json",
    description:
      "Workflow status, agent performance and execution errors.",
    icon: Activity,
  },
];

export default function Reports() {
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");

  async function downloadReport(filename: string) {
    try {
      setDownloading(filename);
      setError("");

      const response = await api.get(
        `/reports/download/${encodeURIComponent(filename)}`,
        {
          responseType: "blob",
        }
      );

      const url = URL.createObjectURL(response.data);

      const link = document.createElement("a");

      link.href = url;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch {
      setError(
        `Unable to download ${filename}. Please verify that the report exists and the API server is running.`
      );
    } finally {
      setDownloading("");
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Reports"
        description="Download generated reports, structured data and workflow results."
      />

      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <AlertCircle
            size={20}
            className="text-red-600 shrink-0"
          />

          <p className="text-sm text-red-700">
            {error}
          </p>
        </div>
      )}

      <section className="bg-white border border-slate-200 rounded-2xl p-7 mb-8">
        <div className="flex flex-wrap items-start gap-5">
          <div className="bg-emerald-50 rounded-2xl p-5">
            <FileSpreadsheet
              size={40}
              className="text-emerald-600"
            />
          </div>

          <div className="flex-1">
            <span className="text-xs font-semibold text-indigo-600">
              CONSOLIDATED REPORT
            </span>

            <h2 className="text-2xl font-bold mt-2">
              AI E-Commerce Report
            </h2>

            <p className="text-sm text-slate-500 mt-3 max-w-2xl leading-relaxed">
              Comprehensive Excel workbook containing product
              content, competitor research, sales analysis,
              image generation results, business insights
              and execution assumptions.
            </p>

            <div className="flex flex-wrap gap-2 mt-4">
              {[
                "Excel Workbook",
                "Multiple Worksheets",
                "Business Intelligence",
              ].map((label) => (
                <span
                  key={label}
                  className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg text-xs"
                >
                  {label}
                </span>
              ))}
            </div>

            <button
              disabled={Boolean(downloading)}
              onClick={() =>
                void downloadReport(
                  "AI_Ecommerce_Report.xlsx"
                )
              }
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-3 text-sm font-medium mt-6 disabled:opacity-50"
            >
              {downloading === "AI_Ecommerce_Report.xlsx" ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Download size={18} />
              )}

              Download Excel Report
            </button>
          </div>
        </div>
      </section>

      <h2 className="text-lg font-semibold mb-5">
        Individual Agent Reports
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {reports.map((report) => {
          const Icon = report.icon;

          return (
            <article
              key={report.filename}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="bg-indigo-50 p-3 rounded-xl">
                  <Icon
                    size={25}
                    className="text-indigo-600"
                  />
                </div>

                <span className="text-xs text-slate-500 bg-slate-100 rounded-lg px-3 py-1">
                  JSON
                </span>
              </div>

              <h3 className="font-semibold text-lg">
                {report.title}
              </h3>

              <p className="text-sm text-slate-500 mt-2 flex-1">
                {report.description}
              </p>

              <div className="flex items-center gap-2 text-xs text-slate-400 mt-5">
                <FileJson size={16} />
                {report.filename}
              </div>

              <button
                disabled={Boolean(downloading)}
                onClick={() =>
                  void downloadReport(report.filename)
                }
                className="flex items-center justify-center gap-2 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 rounded-lg py-2.5 mt-5 text-sm font-medium disabled:opacity-50"
              >
                {downloading === report.filename ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Download size={16} />
                )}

                Download JSON
              </button>
            </article>
          );
        })}
      </div>

      <section className="bg-slate-100 rounded-xl p-5 mt-8">
        <h3 className="font-semibold text-sm">
          Report Information
        </h3>

        <p className="text-sm text-slate-600 mt-2">
          Reports are retrieved from the backend output
          directory. Downloading reports does not execute
          AI agents or consume external API quota.
        </p>
      </section>
    </div>
  );
}
