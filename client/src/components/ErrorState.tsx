
import { AlertCircle } from "lucide-react";

export default function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry: () => void;
}) {
  return (
    <div className="bg-white border border-red-200 rounded-xl p-10 text-center">
      <AlertCircle
        size={36}
        className="mx-auto text-red-500 mb-4"
      />
      <h2 className="font-semibold text-slate-900">
        Unable to load data
      </h2>
      <p className="text-sm text-slate-500 mt-2">
        {message}
      </p>
      <button
        onClick={retry}
        className="mt-5 bg-indigo-600 text-white px-5 py-2 rounded-lg"
      >
        Try Again
      </button>
    </div>
  );
}
