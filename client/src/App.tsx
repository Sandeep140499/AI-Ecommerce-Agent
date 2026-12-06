
import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Loading from "./components/Loading";

// Lazy-loaded pages
const Dashboard = lazy(
  () => import("./pages/Dashboard")
);

const Products = lazy(
  () => import("./pages/Products")
);

const Competitors = lazy(
  () => import("./pages/Competitors")
);

const Sales = lazy(
  () => import("./pages/Sales")
);

const Images = lazy(
  () => import("./pages/Images")
);

const Execution = lazy(
  () => import("./pages/Execution")
);

const Reports = lazy(
  () => import("./pages/Reports")
);

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-50">

        <Sidebar />

        <main className="min-w-0 flex-1 p-6 lg:p-8">

          <Suspense fallback={<Loading />}>

            <Routes>

              <Route
                path="/"
                element={<Dashboard />}
              />

              <Route
                path="/products"
                element={<Products />}
              />

              <Route
                path="/competitors"
                element={<Competitors />}
              />

              <Route
                path="/sales"
                element={<Sales />}
              />

              <Route
                path="/images"
                element={<Images />}
              />

              <Route
                path="/execution"
                element={<Execution />}
              />

              <Route
                path="/reports"
                element={<Reports />}
              />

              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />

            </Routes>

          </Suspense>

        </main>

      </div>
    </BrowserRouter>
  );
}
