
import { Inbox } from "lucide-react";

export default function EmptyState({
  message = "No records available.",
}: {
  message?: string;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
      <Inbox
        size={40}
        className="mx-auto text-slate-400 mb-4"
      />
      <p className="text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
}
