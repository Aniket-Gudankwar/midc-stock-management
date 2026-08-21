import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import ProtectedRoute from "./pages/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import OldStock from "./pages/OldStock";
import NewStock from "./pages/NewStock";
import StockReport from "./pages/StockReport";
import CurrentStock from "./pages/CurrentStock";
import PlantDispatch from "./pages/PlantDispatch";
import PlantStock from "./pages/PlantStock";
import Manufacturing from "./pages/Manufacturing";
import Cutting from "./pages/Cutting";
import ProductStock from "./pages/ProductStock";
import Wastage from "./pages/Wastage";
import Sales from "./pages/Sales";
import OtherExpenses from "./pages/OtherExpenses";
import ManagementOverview from "./pages/ManagementOverview";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/old-stock"
          element={
            <ProtectedRoute>
              <OldStock />
            </ProtectedRoute>
          }
        />

        <Route
          path="/new-stock"
          element={
            <ProtectedRoute>
              <NewStock />
            </ProtectedRoute>
          }
        />

        <Route
          path="/stock-report"
          element={
            <ProtectedRoute>
              <StockReport />
            </ProtectedRoute>
          }
        />

        <Route
          path="/current-stock"
          element={
            <ProtectedRoute>
              <CurrentStock />
            </ProtectedRoute>
          }
        />

        <Route
          path="/plant-dispatch"
          element={
            <ProtectedRoute>
              <PlantDispatch />
            </ProtectedRoute>
          }
        />

        <Route
          path="/plant-stock"
          element={
            <ProtectedRoute>
              <PlantStock />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manufacturing"
          element={
            <ProtectedRoute>
              <Manufacturing />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cutting"
          element={
            <ProtectedRoute>
              <Cutting />
            </ProtectedRoute>
          }
        />

        <Route
          path="/product-stock"
          element={
            <ProtectedRoute>
              <ProductStock />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wastage"
          element={
            <ProtectedRoute>
              <Wastage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sales"
          element={
            <ProtectedRoute>
              <Sales />
            </ProtectedRoute>
          }
        />

        <Route
          path="/other-expenses"
          element={
            <ProtectedRoute>
              <OtherExpenses />
            </ProtectedRoute>
          }
        />

        <Route
          path="/management-overview"
          element={
            <ProtectedRoute>
              <ManagementOverview />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;