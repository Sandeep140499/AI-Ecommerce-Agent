
import { useState } from "react";
import { Search, Package, CheckCircle2, XCircle } from "lucide-react";

import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";

import useApi from "../hooks/useApi";
import { getProducts } from "../services/api";
import type { ProductResponse } from "../types";

export default function Products() {
  const { data, loading, error, reload } =
    useApi<ProductResponse>(getProducts);

  const [search, setSearch] = useState("");

  if (loading) return <Loading />;

  if (error || !data) {
    return (
      <ErrorState
        message={error || "No product data"}
        retry={reload}
      />
    );
  }

  const query = search.trim().toLowerCase();

  const products = data.products.filter((product) =>
    `${product.sku} ${product.title}`
      .toLowerCase()
      .includes(query)
  );

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Product Content"
        description="Manage AI-generated product listings and specifications."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <StatCard
          title="Total Products"
          value={data.totalProducts}
          icon={Package}
          description="Vendor catalog"
        />

        <StatCard
          title="Successful"
          value={data.successful}
          icon={CheckCircle2}
          description="Generated listings"
        />

        <StatCard
          title="Failed"
          value={data.failed}
          icon={XCircle}
          description="Requires attention"
        />
      </div>

      <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 mb-6">
        <Search size={20} className="text-slate-400" />

        <input
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search by SKU or product title..."
          className="w-full outline-none text-sm"
        />
      </div>

      <p className="text-sm text-slate-500 mb-4">
        Showing {products.length} products
      </p>

      {!products.length && (
        <EmptyState message="No matching products found." />
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {products.map((product) => (
          <article
            key={product.sku}
            className="bg-white border border-slate-200 rounded-2xl p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
                {product.sku}
              </span>

              <span className="text-xs text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                Generated
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              {product.title}
            </h2>

            <p className="text-sm text-slate-600 leading-relaxed mt-3">
              {product.description}
            </p>

            <div className="border-t border-slate-100 mt-5 pt-5">
              <h3 className="font-semibold text-sm mb-3">
                Key Features
              </h3>

              <ul className="space-y-2">
                {product.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-slate-600"
                  >
                    <CheckCircle2
                      size={16}
                      className="text-emerald-500 shrink-0 mt-0.5"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-100 mt-5 pt-5">
              <h3 className="font-semibold text-sm mb-3">
                Product Attributes
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {Object.entries(product.attributes).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="bg-slate-50 rounded-lg p-3"
                    >
                      <p className="text-xs text-slate-500">
                        {key}
                      </p>

                      <p className="text-sm font-medium mt-1 break-words">
                        {String(value ?? "N/A")}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {data.errors.length > 0 && (
        <section className="mt-8 bg-white border border-red-200 rounded-xl p-6">
          <h2 className="font-semibold text-red-700 mb-4">
            Failed Product Generations
          </h2>

          {data.errors.map((item, index) => (
            <div
              key={index}
              className="border-b border-slate-100 py-3"
            >
              <p className="font-medium text-sm">
                {item.sku}
              </p>
              <p className="text-xs text-slate-500 mt-1 break-words">
                {item.error}
              </p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
