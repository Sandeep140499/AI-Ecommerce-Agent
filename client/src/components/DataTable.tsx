
import type { ReactNode } from "react";
import EmptyState from "./EmptyState";

interface Column<T> {
  header: string;
  render: (row: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
}

export default function DataTable<T>({
  columns,
  rows,
}: Props<T>) {
  if (!rows.length) {
    return <EmptyState />;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                className="px-5 py-4 font-semibold text-slate-600 whitespace-nowrap"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {rows.map((row, index) => (
            <tr
              key={index}
              className="hover:bg-slate-50 transition"
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className="px-5 py-4 text-slate-700"
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
