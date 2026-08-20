import { useEffect, useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";

function ProductStock() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("product_stock")
      .select(
        "id, product_name, quantity, unit, updated_at"
      )
      .order("product_name", {
        ascending: true,
      });

    if (error) {
      console.error(
        "Product stock error:",
        error
      );

      setLoading(false);
      return;
    }

    setProducts(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const totalStock = products.reduce(
    (total, product) =>
      total + Number(product.quantity || 0),
    0
  );

  return (
    <div className="app">

      <Header
        title="Product Stock"
        subtitle="Available finished product stock"
      />

      <main className="dashboard">

        {loading ? (
          <div className="form-card">
            Loading product stock...
          </div>
        ) : (
          <>
            {/* PRODUCT SUMMARY */}
            <div className="stock-summary">

              <div className="summary-card">
                <span>Total Products</span>

                <strong>
                  {products.length}
                </strong>
              </div>

              <div className="summary-card">
                <span>Total Product Stock</span>

                <strong>
                  {totalStock.toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )} KG
                </strong>
              </div>

            </div>

            {/* PRODUCT TABLE */}
            <div className="form-card">

              <div className="table-header">
                <div>
                  <h2>Available Products</h2>

                  <p className="subtitle">
                    Current finished product inventory
                  </p>
                </div>
              </div>

              {products.length === 0 ? (
                <div className="empty-state">
                  No product stock available.
                </div>
              ) : (
                <div className="table-container">

                  <table className="stock-table">

                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Available Quantity</th>
                        <th>Unit</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>

                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id}>

                          <td>
                            <strong>
                              {product.product_name}
                            </strong>
                          </td>

                          <td>
                            {Number(
                              product.quantity || 0
                            ).toLocaleString(
                              undefined,
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )}
                          </td>

                          <td>
                            {product.unit || "KG"}
                          </td>

                          <td>
                            {product.updated_at
                              ? new Date(
                                  product.updated_at
                                ).toLocaleString()
                              : "—"}
                          </td>

                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>
              )}

              <button
                className="refresh-button"
                onClick={loadProducts}
              >
                Refresh Product Stock
              </button>

            </div>
          </>
        )}

      </main>
    </div>
  );
}

export default ProductStock;