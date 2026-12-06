
import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-80 gap-4">
      <LoaderCircle
        size={32}
        className="animate-spin text-indigo-600"
      />
      <p className="text-sm text-slate-500">
        Loading data...
      </p>
    </div>
  );
}
