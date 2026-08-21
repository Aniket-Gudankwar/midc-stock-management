import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase";

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Logout failed: " + error.message);
    return;
  }

  navigate("/login", { replace: true });
};

  const menuCardStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  };

  return (
    <div className="app">
      <header className="header">
  <h1>Hariom Industries Pvt. Ltd</h1>
  <p>Management Dashboard</p>

  <button
    onClick={handleLogout}
    style={{
      marginTop: "12px",
      padding: "8px 18px",
      borderRadius: "8px",
      border: "1px solid rgba(255,255,255,0.4)",
      background: "rgba(255,255,255,0.12)",
      color: "#fff",
      fontWeight: "600",
      cursor: "pointer",
    }}
  >
    Logout
  </button>
</header>

      <main className="dashboard">
        <div className="dashboard-grid">

          {/* MANAGEMENT OVERVIEW */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/management-overview")}
          >
            <span className="icon">📊</span>
            <span className="card-title">Management Overview</span>
            <span className="card-description">
              View complete business summary
            </span>
          </button>

          {/* OLD STOCK */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/old-stock")}
          >
            <span className="icon">📦</span>
            <span className="card-title">Old Stock</span>
            <span className="card-description">
              Add existing stock
            </span>
          </button>

          {/* NEW STOCK */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/new-stock")}
          >
            <span className="icon">➕</span>
            <span className="card-title">New Stock</span>
            <span className="card-description">
              Add newly received stock
            </span>
          </button>

          {/* STOCK REPORT */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/stock-report")}
          >
            <span className="icon">📊</span>
            <span className="card-title">Stock Report</span>
            <span className="card-description">
              Complete stock history
            </span>
          </button>

          {/* CURRENT STOCK */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/current-stock")}
          >
            <span className="icon">📦</span>
            <span className="card-title">Current Stock</span>
            <span className="card-description">
              View available stock
            </span>
          </button>

          {/* PLANT DISPATCH */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/plant-dispatch")}
          >
            <span className="icon">🚚</span>
            <span className="card-title">Plant Dispatch</span>
            <span className="card-description">
              Send stock to plant
            </span>
          </button>

          {/* PLANT STOCK */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/plant-stock")}
          >
            <span className="icon">🏭</span>
            <span className="card-title">Plant Stock</span>
            <span className="card-description">
              View dispatched and pending material
            </span>
          </button>

          {/* MANUFACTURING */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/manufacturing")}
          >
            <span className="icon">⚙️</span>
            <span className="card-title">Manufacturing</span>
            <span className="card-description">
              Convert plant material into products
            </span>
          </button>

          {/* PRODUCT STOCK */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/product-stock")}
          >
            <span className="icon">📋</span>
            <span className="card-title">Product Stock</span>
            <span className="card-description">
              View available finished products
            </span>
          </button>

          {/* CUTTING */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/cutting")}
          >
            <span className="icon">✂️</span>
            <span className="card-title">Cutting</span>
            <span className="card-description">
              Process products and record wastage
            </span>
          </button>

          {/* WASTAGE */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/wastage")}
          >
            <span className="icon">🗑️</span>
            <span className="card-title">Wastage</span>
            <span className="card-description">
              View manufacturing and cutting wastage
            </span>
          </button>

          {/* SALES */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/sales")}
          >
            <span className="icon">💰</span>
            <span className="card-title">Sales</span>
            <span className="card-description">
              Record product sales and income
            </span>
          </button>

          {/* OTHER EXPENSES */}
          <button
            className="menu-card"
            style={menuCardStyle}
            onClick={() => navigate("/other-expenses")}
          >
            <span className="icon">💸</span>
            <span className="card-title">Other Expenses</span>
            <span className="card-description">
              Record and manage business expenses
            </span>
          </button>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;