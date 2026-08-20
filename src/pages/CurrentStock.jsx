import { useEffect, useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";

function CurrentStock() {
  const [stock, setStock] = useState({
    LL: 0,
    LD: 0,
    PP: 0,
  });

  const [loading, setLoading] = useState(true);

  const loadStock = async () => {
    setLoading(true);

    // TOTAL STOCK
    const { data: stockData, error: stockError } =
      await supabase
        .from("stock_entries")
        .select("stock_name, total_kg");

    if (stockError) {
      console.error(
        "Stock error:",
        stockError
      );

      setLoading(false);
      return;
    }

    // PLANT DISPATCH
    const {
      data: dispatchData,
      error: dispatchError,
    } = await supabase
      .from("stock_dispatches")
      .select("stock_name, total_kg");

    if (dispatchError) {
      console.error(
        "Dispatch error:",
        dispatchError
      );

      setLoading(false);
      return;
    }

    const result = {
      LL: 0,
      LD: 0,
      PP: 0,
    };

    // ADD OLD + NEW STOCK
    (stockData || []).forEach((item) => {
      if (result[item.stock_name] !== undefined) {
        result[item.stock_name] += Number(
          item.total_kg || 0
        );
      }
    });

    // SUBTRACT PLANT DISPATCH
    (dispatchData || []).forEach((item) => {
      if (result[item.stock_name] !== undefined) {
        result[item.stock_name] -= Number(
          item.total_kg || 0
        );
      }
    });

    setStock(result);
    setLoading(false);
  };

  useEffect(() => {
    loadStock();
  }, []);

  const total =
    stock.LL +
    stock.LD +
    stock.PP;

  return (
    <div className="app">

      <Header
        title="Current Stock"
        subtitle="Current available stock"
      />

      <main className="dashboard">

        {loading ? (
          <div className="form-card">
            Loading stock...
          </div>
        ) : (
          <>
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

            <div className="form-card">

              <h2>Total Current Stock</h2>

              <div className="calculation-box">

                <div>
                  <span>Available Stock</span>

                  <strong>
                    {total.toLocaleString()} KG
                  </strong>
                </div>

              </div>

              <button
                className="refresh-button"
                onClick={loadStock}
              >
                Refresh Stock
              </button>

            </div>
          </>
        )}

      </main>
    </div>
  );
}

export default CurrentStock;