import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/old-stock" element={<OldStock />} />
        <Route path="/new-stock" element={<NewStock />} />
        <Route path="/stock-report" element={<StockReport />} />
        <Route path="/current-stock" element={<CurrentStock />} />
        <Route path="/plant-dispatch" element={<PlantDispatch />} />
        <Route path="/plant-stock" element={<PlantStock />} />
        <Route path="/manufacturing" element={<Manufacturing />} />
        <Route path="/cutting" element={<Cutting />} />
        <Route path="/product-stock" element={<ProductStock />} />
        <Route path="/wastage" element={<Wastage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;