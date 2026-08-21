import { useEffect, useState } from "react";
import { supabase } from "../supabase";

function ManagementOverview() {
  const [stock, setStock] = useState({
    LL: 0,
    LD: 0,
    PP: 0,
  });

  const [financials, setFinancials] = useState({
    grossIncome: 0,
    totalExpenses: 0,
    netProfit: 0,
  });

  const [plantPending, setPlantPending] = useState(0);
  const [totalWastage, setTotalWastage] = useState(0);
  const [finishedProducts, setFinishedProducts] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadStock = async () => {
    const { data: stockData, error: stockError } = await supabase
      .from("stock_entries")
      .select("stock_name, total_kg");

    if (stockError) {
      console.error("Stock entries error:", stockError);
      return;
    }

    const { data: dispatchData, error: dispatchError } = await supabase
      .from("stock_dispatches")
      .select("stock_name, total_kg");

    if (dispatchError) {
      console.error("Dispatch error:", dispatchError);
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
        result[item.stock_name] += Number(item.total_kg || 0);
      }
    });

    // SUBTRACT DISPATCH
    (dispatchData || []).forEach((item) => {
      if (result[item.stock_name] !== undefined) {
        result[item.stock_name] -= Number(item.total_kg || 0);
      }
    });

    setStock(result);
  };

  const loadFinancials = async () => {
    const { data: salesData, error: salesError } = await supabase
      .from("sales")
      .select("total_amount");

    if (salesError) {
      console.error("Sales error:", salesError);
      return;
    }

    const { data: expenseData, error: expenseError } = await supabase
      .from("other_expenses")
      .select("amount");

    if (expenseError) {
      console.error("Expense error:", expenseError);
      return;
    }

    const grossIncome = (salesData || []).reduce(
      (sum, item) => sum + Number(item.total_amount || 0),
      0
    );

    const totalExpenses = (expenseData || []).reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

    setFinancials({
      grossIncome,
      totalExpenses,
      netProfit: grossIncome - totalExpenses,
    });
  };

  const loadPlantPending = async () => {
    const { data, error } = await supabase
      .from("plant_stock_summary")
      .select("pending_kg");

    if (error) {
      console.error("Plant stock error:", error);
      return;
    }

    const total = (data || []).reduce(
      (sum, item) => sum + Number(item.pending_kg || 0),
      0
    );

    setPlantPending(total);
  };

  const loadWastage = async () => {
    const { data, error } = await supabase
      .from("production_wastage")
      .select("quantity");

    if (error) {
      console.error("Wastage error:", error);
      return;
    }

    const total = (data || []).reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );

    setTotalWastage(total);
  };

  const loadFinishedProducts = async () => {
    const { data, error } = await supabase
      .from("product_stock")
      .select("id");

    if (error) {
      console.error("Product stock error:", error);
      return;
    }

    setFinishedProducts((data || []).length);
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);

      await Promise.all([
        loadStock(),
        loadFinancials(),
        loadPlantPending(),
        loadWastage(),
        loadFinishedProducts(),
      ]);

      setLoading(false);
    };

    loadAll();
  }, []);

  const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const cardStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    minHeight: "120px",
  };

  return (
    <div className="app">
      {/* SAME HEADER STYLE AS THE OTHER PAGES */}
      <header className="header">
        <h1>Management Overview</h1>
        <p>Current business status at a glance</p>
      </header>

      <main className="dashboard">
        {/* SAME DASHBOARD BUTTON STYLE USED THROUGHOUT THE APP */}
        <button
          className="back-button"
          onClick={() => window.history.back()}
        >
          ← Dashboard
        </button>

        {/* 9 MANAGEMENT VALUES — 3 × 3 */}
        <div
          className="summary-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: "16px",
            marginTop: "24px",
          }}
        >
          <div className="summary-card" style={cardStyle}>
            <span>LL Stock</span>
            <strong>
              {loading ? "Loading..." : `${formatNumber(stock.LL)} KG`}
            </strong>
          </div>

          <div className="summary-card" style={cardStyle}>
            <span>LD Stock</span>
            <strong>
              {loading ? "Loading..." : `${formatNumber(stock.LD)} KG`}
            </strong>
          </div>

          <div className="summary-card" style={cardStyle}>
            <span>PP Stock</span>
            <strong>
              {loading ? "Loading..." : `${formatNumber(stock.PP)} KG`}
            </strong>
          </div>

          <div className="summary-card" style={cardStyle}>
            <span>Gross Income</span>
            <strong>
              Rs. {formatMoney(financials.grossIncome)}
            </strong>
          </div>

          <div className="summary-card" style={cardStyle}>
            <span>Expenses</span>
            <strong>
              Rs. {formatMoney(financials.totalExpenses)}
            </strong>
          </div>

          <div className="summary-card" style={cardStyle}>
            <span>Net Profit</span>
            <strong>
              Rs. {formatMoney(financials.netProfit)}
            </strong>
          </div>

          <div className="summary-card" style={cardStyle}>
            <span>Pending</span>
            <strong>
              {loading
                ? "Loading..."
                : `${formatNumber(plantPending)} KG`}
            </strong>
          </div>

          <div className="summary-card" style={cardStyle}>
            <span>Wastage</span>
            <strong>
              {loading
                ? "Loading..."
                : `${formatNumber(totalWastage)} KG`}
            </strong>
          </div>

          <div className="summary-card" style={cardStyle}>
            <span>Products</span>
            <strong>
              {loading ? "Loading..." : finishedProducts}
            </strong>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ManagementOverview;