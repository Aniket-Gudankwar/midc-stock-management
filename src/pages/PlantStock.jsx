import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import Header from "../components/Header";

function PlantStock() {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadStock = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("plant_stock_summary")
      .select("*")
      .order("stock_name");

    if (error) {
      alert("Failed to load plant stock: " + error.message);
    } else {
      setStock(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadStock();
  }, []);

  return (
    <div className="app">
      <Header
        title="Plant Stock"
        subtitle="Track dispatched, consumed and pending stock"
      />

      <main className="dashboard">
        <div className="table-header">
          <div>
            <h2>Plant Stock</h2>
            <p className="subtitle">
              Current material available at plant
            </p>
          </div>

          <button className="refresh-button" onClick={loadStock}>
            ↻ Refresh
          </button>
        </div>

        <div className="form-card">
          {loading ? (
            <p className="empty">Loading plant stock...</p>
          ) : stock.length === 0 ? (
            <p className="empty">
              No plant stock available.
            </p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Stock</th>
                    <th>Dispatched</th>
                    <th>Consumed</th>
                    <th>Pending</th>
                  </tr>
                </thead>

                <tbody>
                  {stock.map((item) => (
                    <tr key={item.stock_name}>
                      <td>
                        <strong>{item.stock_name}</strong>
                      </td>

                      <td>
                        {Number(item.dispatched_kg).toLocaleString()} KG
                      </td>

                      <td>
                        {Number(item.consumed_kg).toLocaleString()} KG
                      </td>

                      <td>
                        <strong>
                          {Number(item.pending_kg).toLocaleString()} KG
                        </strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default PlantStock;