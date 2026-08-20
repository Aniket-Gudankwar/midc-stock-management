import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import Header from "../components/Header";

function Manufacturing() {
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState({
    plantName: "",
    inputStock: "LL",
    inputQuantity: "",
    productionDate: new Date().toISOString().split("T")[0],
    productName: "",
    customProductName: "",
    outputQuantity: "",
    remarks: "",
  });

  const [loading, setLoading] = useState(false);

  // Load existing products
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from("product_stock")
      .select("product_name")
      .order("product_name", { ascending: true });

    if (error) {
      console.error("Error loading products:", error);
      return;
    }

    setProducts(data || []);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const isCustomProduct = form.productName === "__CUSTOM__";

  const actualProductName = isCustomProduct
    ? form.customProductName.trim()
    : form.productName.trim();

  const inputQuantity = Number(form.inputQuantity) || 0;
  const outputQuantity = Number(form.outputQuantity) || 0;

  const wastageQuantity =
    inputQuantity > 0 && outputQuantity >= 0
      ? Math.max(inputQuantity - outputQuantity, 0)
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.inputQuantity || inputQuantity <= 0) {
      alert("Please enter a valid input quantity.");
      return;
    }

    if (!actualProductName) {
      alert("Please select or enter a product name.");
      return;
    }

    if (!form.outputQuantity || outputQuantity <= 0) {
      alert("Please enter a valid output quantity.");
      return;
    }

    if (outputQuantity > inputQuantity) {
      alert("Output quantity cannot be greater than input quantity.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.rpc("record_manufacturing", {
        p_product_name: actualProductName,
        p_production_date: form.productionDate,
        p_input_stock: form.inputStock,
        p_input_quantity: inputQuantity,
        p_output_quantity: outputQuantity,
        p_wastage_quantity: wastageQuantity,
        p_unit: "KG",
        p_plant_name: form.plantName.trim(),
        p_remarks: form.remarks.trim() || null,
      });

      if (error) {
        throw error;
      }

      alert("Manufacturing record saved successfully.");

      setForm({
        plantName: "",
        inputStock: "LL",
        inputQuantity: "",
        productionDate: new Date().toISOString().split("T")[0],
        productName: "",
        customProductName: "",
        outputQuantity: "",
        remarks: "",
      });

      fetchProducts();
    } catch (error) {
      console.error("Manufacturing save error:", error);
      alert(`Failed to save manufacturing: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Header
        title="Manufacturing"
        subtitle="Convert plant material into finished products"
      />

      <main className="dashboard">
        <div className="form-card">
          <div className="table-header">
            <div>
              <h2>Manufacturing Entry</h2>
              <p className="subtitle">
                Record production, output and wastage
              </p>
            </div>
          </div>

          <form className="stock-form" onSubmit={handleSubmit}>
            <div className="form-grid">

              {/* Plant */}
              <div className="field">
                <label>Plant</label>
                <input
                  type="text"
                  name="plantName"
                  value={form.plantName}
                  onChange={handleChange}
                  placeholder="Enter plant name"
                />
              </div>

              {/* Production Date */}
              <div className="field">
                <label>Production Date</label>
                <input
                  type="date"
                  name="productionDate"
                  value={form.productionDate}
                  onChange={handleChange}
                />
              </div>

              {/* Input Stock */}
              <div className="field">
                <label>Input Stock</label>
                <select
                  name="inputStock"
                  value={form.inputStock}
                  onChange={handleChange}
                >
                  <option value="LL">LL</option>
                  <option value="LD">LD</option>
                  <option value="PP">PP</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Input Quantity */}
              <div className="field">
                <label>Input Quantity (KG)</label>
                <input
                  type="number"
                  name="inputQuantity"
                  value={form.inputQuantity}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="Enter input quantity"
                />
              </div>

              {/* Product */}
              <div className="field">
                <label>Product</label>
                <select
                  name="productName"
                  value={form.productName}
                  onChange={handleChange}
                >
                  <option value="">Select product</option>

                  {products.map((product) => (
                    <option
                      key={product.product_name}
                      value={product.product_name}
                    >
                      {product.product_name}
                    </option>
                  ))}

                  <option value="__CUSTOM__">
                    + Custom Product
                  </option>
                </select>
              </div>

              {/* Custom Product */}
              {isCustomProduct && (
                <div className="field">
                  <label>Custom Product Name</label>
                  <input
                    type="text"
                    name="customProductName"
                    value={form.customProductName}
                    onChange={handleChange}
                    placeholder="Enter new product name"
                  />
                </div>
              )}

              {/* Output */}
              <div className="field">
                <label>Output Quantity (KG)</label>
                <input
                  type="number"
                  name="outputQuantity"
                  value={form.outputQuantity}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  max={inputQuantity || undefined}
                  placeholder="Enter output quantity"
                />
              </div>

              {/* Remarks */}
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

            {/* Calculation */}
            <div className="calculation-box">
              <div>
                <span>Input Quantity</span>
                <strong>{inputQuantity.toFixed(2)} KG</strong>
              </div>

              <div>
                <span>Output Quantity</span>
                <strong>{outputQuantity.toFixed(2)} KG</strong>
              </div>

              <div>
                <span>Wastage</span>
                <strong>{wastageQuantity.toFixed(2)} KG</strong>
              </div>

              <div>
                <span>Balance Check</span>
                <strong>
                  {inputQuantity > 0 &&
                  outputQuantity > 0 &&
                  outputQuantity <= inputQuantity
                    ? "✓ Valid"
                    : "—"}
                </strong>
              </div>
            </div>

            <button
              type="submit"
              className="save-button"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Manufacturing"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Manufacturing;