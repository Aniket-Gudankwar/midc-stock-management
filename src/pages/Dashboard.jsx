import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase";

function Dashboard() {
  const navigate = useNavigate();

  const [stock, setStock] = useState({
    LL: 0,
    LD: 0,
    PP: 0,
  });

  const loadStock = async () => {
  const { data: stockData, error: stockError } =
    await supabase
      .from("stock_entries")
      .select("stock_name, total_kg");

  if (stockError) {
    console.error(stockError);
    return;
  }

  const {
    data: dispatchData,
    error: dispatchError,
  } = await supabase
    .from("stock_dispatches")
    .select("stock_name, total_kg");

  if (dispatchError) {
    console.error(dispatchError);
    return;
  }

  const result = {
    LL: 0,
    LD: 0,
    PP: 0,
  };

  // ADD STOCK
  (stockData || []).forEach((item) => {
    if (result[item.stock_name] !== undefined) {
      result[item.stock_name] += Number(
        item.total_kg || 0
      );
    }
  });

  // SUBTRACT DISPATCH
  (dispatchData || []).forEach((item) => {
    if (result[item.stock_name] !== undefined) {
      result[item.stock_name] -= Number(
        item.total_kg || 0
      );
    }
  });

  setStock(result);
};

  useEffect(() => {
    loadStock();
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h1>MIDC Stock Management</h1>
        <p>Stock management system</p>
      </header>

      <main className="dashboard">
        
        <div className="stock-summary">
          <div className="summary-card">
            <span>LL Current Stock</span>
            <strong>
              {stock.LL.toLocaleString()} KG
            </strong>
          </div>

          <div className="summary-card">
            <span>LD Current Stock</span>
            <strong>
              {stock.LD.toLocaleString()} KG
            </strong>
          </div>

          <div className="summary-card">
            <span>PP Current Stock</span>
            <strong>
              {stock.PP.toLocaleString()} KG
            </strong>
          </div>
        </div>

        <div className="dashboard-grid">

          <button
            className="menu-card"
            onClick={() =>
              navigate("/old-stock")
            }
          >
            <span className="icon">📦</span>
            <span className="card-title">
              Old Stock
            </span>
            <span className="card-description">
              Add existing stock
            </span>
          </button>

          <button
            className="menu-card"
            onClick={() =>
              navigate("/new-stock")
            }
          >
            <span className="icon">➕</span>
            <span className="card-title">
              New Stock
            </span>
            <span className="card-description">
              Add newly received stock
            </span>
          </button>

          <button
            className="menu-card"
            onClick={() =>
              navigate("/stock-report")
            }
          >
            <span className="icon">📊</span>
            <span className="card-title">
              Stock Report
            </span>
            <span className="card-description">
              Complete stock history
            </span>
          </button>

          <button
            className="menu-card"
            onClick={() =>
              navigate("/current-stock")
            }
          >
            <span className="icon">📦</span>
            <span className="card-title">
              Current Stock
            </span>
            <span className="card-description">
              View available stock
            </span>
          </button>

          <button
            className="menu-card"
            onClick={() =>
              navigate("/plant-dispatch")
            }
          >
            <span className="icon">🚚</span>
            <span className="card-title">
              Plant Dispatch
            </span>
            <span className="card-description">
              Send stock to plant
            </span>
          </button>

          <button
  className="menu-card"
  onClick={() => navigate("/plant-stock")}
>
  <span className="icon">🏭</span>
  <span className="card-title">Plant Stock</span>
  <span className="card-description">
    View dispatched and pending material
  </span>
</button>

          <button
            className="menu-card"
            onClick={() => navigate("/manufacturing")}
          >
            <span className="icon">⚙️</span>
            <span className="card-title">
              Manufacturing
            </span>
            <span className="card-description">
              Convert plant material into products
            </span>
          </button>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;