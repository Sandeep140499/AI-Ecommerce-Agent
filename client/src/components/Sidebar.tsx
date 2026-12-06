
import {
  Bot,
  LayoutDashboard,
  Package,
  Search,
  ChartColumn,
  Image,
  Activity,
  FileSpreadsheet,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Product Content",
    path: "/products",
    icon: Package,
  },
  {
    name: "Competitor Research",
    path: "/competitors",
    icon: Search,
  },
  {
    name: "Sales Analytics",
    path: "/sales",
    icon: ChartColumn,
  },
  {
    name: "Lifestyle Images",
    path: "/images",
    icon: Image,
  },
  {
    name: "Execution Logs",
    path: "/execution",
    icon: Activity,
  },
  {
    name: "Reports",
    path: "/reports",
    icon: FileSpreadsheet,
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 bg-slate-950 text-white h-screen sticky top-0 p-5 flex flex-col overflow-y-auto">
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-indigo-600 p-2.5 rounded-xl">
          <Bot size={25} />
        </div>

        <div>
          <h1 className="font-bold text-lg">
            Commerce AI
          </h1>

          <p className="text-xs text-slate-400">
            Intelligence Platform
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500 font-semibold mb-4">
        WORKSPACE
      </p>

      <nav className="space-y-2">
        {menuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors duration-200 ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={19} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-8">
        <div className="border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <Bot size={16} className="text-indigo-400" />

            <p className="text-sm font-semibold">
              AI Agent Engine
            </p>
          </div>

          <p className="text-xs text-slate-400 mt-2">
            LangGraph · Gemini · Tavily
          </p>

          <p className="text-xs text-slate-500 mt-2">
            Version 1.0.0
          </p>
        </div>
      </div>
    </aside>
  );
}
