import { useEffect, useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";

function Sales() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    productName: "",
    quantity: "",
    sellingRate: "",
    saleDate: new Date().toISOString().split("T")[0],
    customerName: "",
    remarks: "",
  });

  useEffect(() => {
    loadProducts();
    loadSales();
  }, []);

  const loadProducts = async () => {
    const { data, error } = await supabase
      .from("product_stock")
      .select("product_name, quantity, unit")
      .gt("quantity", 0)
      .order("product_name", {
        ascending: true,
      });

    if (error) {
      console.error("Product loading error:", error);
      return;
    }

    setProducts(data || []);
  };

  const loadSales = async () => {
    const { data, error } = await supabase
      .from("sales")
      .select("*")
      .order("sale_date", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      });

    if (error) {
      console.error("Sales loading error:", error);
      return;
    }

    setSales(data || []);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const selectedProduct = products.find(
    (product) =>
      product.product_name === form.productName
  );

  const availableQuantity = Number(
    selectedProduct?.quantity || 0
  );

  const quantity = Number(form.quantity) || 0;
  const sellingRate =
    Number(form.sellingRate) || 0;

  const totalAmount = quantity * sellingRate;

  const saveSale = async (e) => {
    e.preventDefault();

    if (!form.productName) {
      alert("Please select product.");
      return;
    }

    if (!quantity || quantity <= 0) {
      alert("Please enter valid quantity.");
      return;
    }

    if (quantity > availableQuantity) {
      alert(
        `Insufficient stock. Available stock: ${availableQuantity.toFixed(
          2
        )} KG`
      );
      return;
    }

    if (sellingRate < 0) {
      alert("Selling rate cannot be negative.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.rpc(
        "record_sale",
        {
          p_product_name:
            form.productName,
          p_quantity: quantity,
          p_selling_rate:
            sellingRate,
          p_sale_date:
            form.saleDate,
          p_customer_name:
            form.customerName.trim() ||
            null,
          p_remarks:
            form.remarks.trim() ||
            null,
        }
      );

      if (error) {
        throw error;
      }

      alert("Sale recorded successfully.");

      setForm({
        productName: "",
        quantity: "",
        sellingRate: "",
        saleDate:
          new Date()
            .toISOString()
            .split("T")[0],
        customerName: "",
        remarks: "",
      });

      await loadProducts();
      await loadSales();
    } catch (error) {
      console.error("Sale save error:", error);

      alert(
        `Failed to save sale: ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const totalIncome = sales.reduce(
    (sum, sale) =>
      sum + Number(sale.total_amount || 0),
    0
  );

  return (
    <div className="app">
      <Header
        title="Sales"
        subtitle="Record product sales and income"
      />

      <main className="dashboard">

        {/* SUMMARY */}

        <div className="stock-summary">

          <div className="summary-card">
            <span>Total Sales</span>

            <strong>
              {sales.length}
            </strong>
          </div>

          <div className="summary-card">
            <span>Gross Income</span>

            <strong>
              Rs.{" "}
              {totalIncome.toLocaleString(
                "en-IN",
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}
            </strong>
          </div>

        </div>

        {/* SALE FORM */}

        <div className="form-card">

          <div className="table-header">
            <div>
              <h2>Sale Entry</h2>

              <p className="subtitle">
                Record finished product sales
              </p>
            </div>
          </div>

          <form
            className="stock-form"
            onSubmit={saveSale}
          >
            <div className="form-grid">

              <div className="field">
                <label>Product</label>

                <select
                  name="productName"
                  value={form.productName}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select product
                  </option>

                  {products.map(
                    (product) => (
                      <option
                        key={
                          product.product_name
                        }
                        value={
                          product.product_name
                        }
                      >
                        {
                          product.product_name
                        }
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="field">
                <label>Available Stock</label>

                <input
                  type="text"
                  value={
                    selectedProduct
                      ? `${availableQuantity.toFixed(
                          2
                        )} ${
                          selectedProduct.unit ||
                          "KG"
                        }`
                      : "—"
                  }
                  readOnly
                />
              </div>

              <div className="field">
                <label>Sale Date</label>

                <input
                  type="date"
                  name="saleDate"
                  value={form.saleDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="field">
                <label>Quantity (KG)</label>

                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  min="0"
                  max={
                    availableQuantity ||
                    undefined
                  }
                  step="0.01"
                  placeholder="Enter quantity"
                  required
                />
              </div>

              <div className="field">
                <label>
                  Selling Rate (Rs./KG)
                </label>

                <input
                  type="number"
                  name="sellingRate"
                  value={form.sellingRate}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="Enter selling rate"
                  required
                />
              </div>

              <div className="field">
                <label>Customer Name</label>

                <input
                  type="text"
                  name="customerName"
                  value={form.customerName}
                  onChange={handleChange}
                  placeholder="Optional"
                />
              </div>

              <div className="field">
                <label>Remarks</label>

                <input
                  type="text"
                  name="remarks"
                  value={form.remarks}
                  onChange={handleChange}
                  placeholder="Optional remarks"
                />
              </div>

            </div>

            {/* CALCULATION */}

            <div className="calculation-box">

              <div>
                <span>Quantity</span>

                <strong>
                  {quantity.toFixed(2)} KG
                </strong>
              </div>

              <div>
                <span>Selling Rate</span>

                <strong>
                  Rs.{" "}
                  {sellingRate.toFixed(2)}
                </strong>
              </div>

              <div>
                <span>Sale Amount</span>

                <strong>
                  Rs.{" "}
                  {totalAmount.toLocaleString(
                    "en-IN",
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}
                </strong>
              </div>

            </div>

            <button
              type="submit"
              className="save-button"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : "Save Sale"}
            </button>

          </form>
        </div>

        {/* SALES HISTORY */}

        <div className="form-card">

          <div className="table-header">
            <div>
              <h2>Sales History</h2>

              <p className="subtitle">
                Recorded product sales
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={() => {
                loadProducts();
                loadSales();
              }}
            >
              Refresh
            </button>
          </div>

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Rate</th>
                  <th>Total Amount</th>
                  <th>Customer</th>
                </tr>
              </thead>

              <tbody>

                {sales.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      style={{
                        textAlign: "center",
                        padding: "30px",
                      }}
                    >
                      No sales recorded
                    </td>
                  </tr>
                ) : (
                  sales.map((sale) => (
                    <tr key={sale.id}>

                      <td>
                        {sale.sale_date}
                      </td>

                      <td>
                        {sale.product_name}
                      </td>

                      <td>
                        {Number(
                          sale.quantity
                        ).toFixed(2)}{" "}
                        {sale.unit}
                      </td>

                      <td>
                        Rs.{" "}
                        {Number(
                          sale.selling_rate
                        ).toLocaleString(
                          "en-IN",
                          {
                            minimumFractionDigits: 2,
                          }
                        )}
                      </td>

                      <td>
                        <strong>
                          Rs.{" "}
                          {Number(
                            sale.total_amount
                          ).toLocaleString(
                            "en-IN",
                            {
                              minimumFractionDigits: 2,
                            }
                          )}
                        </strong>
                      </td>

                      <td>
                        {sale.customer_name ||
                          "—"}
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>
        </div>

      </main>
    </div>
  );
}

export default Sales;