
import {
  Image as ImageIcon,
  Package,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Download,
  AlertCircle,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";

import useApi from "../hooks/useApi";
import { getImages } from "../services/api";
import type { ImageResponse } from "../types";

function getImageUrl(filePath: string) {
  const filename = filePath
    .replaceAll("\\", "/")
    .split("/")
    .pop();

  return `/images/${encodeURIComponent(filename || "")}`;
}

function getErrorMessage(error: string) {
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(error)) {
    return "Image generation API quota exhausted. Available quota or billing is required.";
  }

  return error;
}

export default function Images() {
  const { data, loading, error, reload } =
    useApi<ImageResponse>(getImages);

  if (loading) return <Loading />;

  if (error || !data) {
    return (
      <ErrorState
        message={error || "Image data unavailable"}
        retry={reload}
      />
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Lifestyle Images"
        description="AI-generated product photography and image generation results."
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
          title="Selected Products"
          value={data.selectedProducts}
          icon={Package}
          description="Products selected for generation"
        />

        <StatCard
          title="Generated Images"
          value={data.successful}
          icon={CheckCircle2}
          description="Successfully generated"
        />

        <StatCard
          title="Failed Generations"
          value={data.failed}
          icon={XCircle}
          description="Requires attention"
        />
      </div>

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 mb-8 flex items-start gap-3">
        <ImageIcon
          size={22}
          className="text-indigo-600 shrink-0"
        />

        <div>
          <h2 className="font-semibold text-indigo-900">
            Image Generation Methodology
          </h2>

          <p className="text-sm text-indigo-800 mt-2">
            Lifestyle images are generated using original
            vendor images as visual references. The workflow
            instructs the AI model to preserve product color,
            shape, proportions and materials. Generated images
            require visual quality verification.
          </p>
        </div>
      </div>

      {!data.images.length && (
        <EmptyState message="No lifestyle images have been successfully generated yet." />
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {data.images.map((item) => (
          <article
            key={item.sku}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
          >
            <div className="flex justify-between items-center p-5">
              <div>
                <h2 className="font-semibold">
                  {item.sku}
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  {item.model}
                </p>
              </div>

              <span className="text-xs text-emerald-700 bg-emerald-50 rounded-full px-3 py-1.5">
                Generated
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 px-5">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Original Product
                </p>

                <img
                  src={item.sourceImage}
                  alt={`Original product ${item.sku}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-64 object-contain bg-slate-50 rounded-xl"
                />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">
                  AI Lifestyle Image
                </p>

                <img
                  src={getImageUrl(item.generatedImage)}
                  alt={`Generated lifestyle image ${item.sku}`}
                  loading="lazy"
                  className="w-full h-64 object-cover bg-slate-50 rounded-xl"
                />
              </div>
            </div>

            <div className="p-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {new Date(item.generatedAt).toLocaleString()}
              </span>

              <a
                href={getImageUrl(item.generatedImage)}
                download
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm"
              >
                <Download size={16} />
                Download Image
              </a>
            </div>
          </article>
        ))}
      </div>

      {data.errors.length > 0 && (
        <section className="mt-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <AlertCircle
              size={22}
              className="text-red-500"
            />

            <h2 className="font-semibold text-lg">
              Generation Errors
            </h2>
          </div>

          <div className="space-y-4">
            {data.errors.map((item, index) => (
              <div
                key={index}
                className="border border-red-100 bg-red-50 rounded-xl p-4"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm">
                    {item.sku}
                  </span>

                  <span className="text-xs text-red-600">
                    Failed
                  </span>
                </div>

                <p className="text-sm text-red-800 mt-2">
                  {getErrorMessage(item.error)}
                </p>

                <details className="mt-3">
                  <summary className="text-xs text-slate-600 cursor-pointer">
                    View technical details
                  </summary>

                  <pre className="text-xs whitespace-pre-wrap break-all mt-3 max-h-60 overflow-auto">
                    {item.error}
                  </pre>
                </details>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
