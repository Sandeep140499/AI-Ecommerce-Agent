
import { useState } from "react";
import {
  Search,
  Globe,
  ExternalLink,
  Package,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import DataTable from "../components/DataTable";

import useApi from "../hooks/useApi";
import { getCompetitors } from "../services/api";
import type {
  Competitor,
  CompetitorResponse,
} from "../types";

function formatPrice(value: number | null) {
  return value === null
    ? "N/A"
    : `$${value.toFixed(2)}`;
}

export default function Competitors() {
  const { data, loading, error, reload } =
    useApi<CompetitorResponse>(getCompetitors);

  const [search, setSearch] = useState("");

  if (loading) return <Loading />;

  if (error || !data) {
    return (
      <ErrorState
        message={error || "No competitor data available"}
        retry={reload}
      />
    );
  }

  const totalListings = data.results.reduce(
    (sum, item) => sum + item.competitors.length,
    0
  );

  const query = search.trim().toLowerCase();

  const results = data.results.filter((item) =>
    [
      item.sku,
      ...item.competitors.map(
        (competitor) =>
          `${competitor.productName} ${competitor.marketplace}`
      ),
    ]
      .join(" ")
      .toLowerCase()
      .includes(query)
  );

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Competitor Research"
        description="Market intelligence, comparable products and pricing analysis."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <StatCard
          title="Products Researched"
          value={data.selectedProducts}
          icon={Package}
          description="Selected vendor products"
        />

        <StatCard
          title="Products With Matches"
          value={data.productsWithMatches}
          icon={TrendingUp}
          description="Products with competitor evidence"
        />

        <StatCard
          title="Competitor Listings"
          value={totalListings}
          icon={Globe}
          description="Comparable market listings"
        />
      </div>

      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
        <AlertCircle
          size={20}
          className="text-amber-600 shrink-0"
        />
        <div>
          <p className="text-sm font-semibold text-amber-900">
            Pricing Methodology
          </p>
          <p className="text-sm text-amber-800 mt-1">
            Actual selling prices are unavailable.
            Reference prices represent hypothetical market
            benchmarks, not confirmed company prices.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 mb-6">
        <Search size={20} className="text-slate-400" />
        <input
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search SKU, marketplace or product..."
          className="w-full outline-none text-sm"
        />
      </div>

      {!results.length && (
        <EmptyState message="No matching competitor results." />
      )}

      <div className="space-y-6">
        {results.map((item) => (
          <section
            key={item.sku}
            className="bg-white border border-slate-200 rounded-2xl p-6"
          >
            <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
              <div>
                <h2 className="text-lg font-bold">
                  {item.sku}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Market benchmark:{" "}
                  {formatPrice(item.referencePrice)}
                </p>
              </div>

              <span
                className={`text-xs px-3 py-1.5 rounded-full ${
                  item.competitors.length
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {item.status.replaceAll("_", " ")}
              </span>
            </div>

            <DataTable<Competitor>
              rows={item.competitors}
              columns={[
                {
                  header: "Competitor Product",
                  render: (row) => (
                    <span className="font-medium">
                      {row.productName}
                    </span>
                  ),
                },
                {
                  header: "Marketplace",
                  render: (row) => row.marketplace,
                },
                {
                  header: "Competitor Price",
                  render: (row) =>
                    formatPrice(row.price),
                },
                {
                  header: "Reference Price",
                  render: (row) =>
                    formatPrice(row.assumedReferencePrice),
                },
                {
                  header: "Price Difference",
                  render: (row) => (
                    <span
                      className={
                        row.priceDifference === null
                          ? "text-slate-500"
                          : row.priceDifference > 0
                            ? "text-red-600 font-medium"
                            : "text-emerald-600 font-medium"
                      }
                    >
                      {formatPrice(row.priceDifference)}
                    </span>
                  ),
                },
                {
                  header: "Source",
                  render: (row) =>
                    /^https?:\/\//i.test(row.sourceUrl) ? (
                      <a
                        href={row.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-indigo-600 whitespace-nowrap"
                      >
                        View Listing
                        <ExternalLink size={14} />
                      </a>
                    ) : (
                      "Unavailable"
                    ),
                },
              ]}
            />

            {item.competitors.length > 0 && (
              <div className="mt-5">
                <h3 className="font-semibold text-sm mb-3">
                  Competitive Insights
                </h3>

                <div className="space-y-3">
                  {item.competitors.map((competitor, index) => (
                    <div
                      key={index}
                      className="bg-slate-50 rounded-lg p-4"
                    >
                      <p className="text-sm font-medium">
                        {competitor.marketplace}
                      </p>
                      <p className="text-sm text-slate-600 mt-1">
                        {competitor.insight}
                      </p>
                      <p className="text-xs text-slate-500 mt-2">
                        Price evidence: {competitor.priceEvidence}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      {data.errors.length > 0 && (
        <section className="mt-8 bg-white border border-red-200 rounded-xl p-6">
          <h2 className="font-semibold text-red-700 mb-4">
            Research Errors
          </h2>

          {data.errors.map((item, index) => (
            <div
              key={index}
              className="border-b border-slate-100 py-3"
            >
              <p className="font-medium text-sm">
                {item.sku}
              </p>
              <p className="text-xs text-slate-500 mt-1 break-all">
                {item.error}
              </p>
            </div>
          ))}
        </section>
      )}

      <section className="mt-8 bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-semibold mb-4">
          Research Assumptions
        </h2>

        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600">
          {data.assumptions.map((assumption, index) => (
            <li key={index}>{assumption}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
