import { useEffect, useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";

function Cutting() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    inputProduct: "",
    inputQuantity: "",
    outputProduct: "",
    customOutputProduct: "",
    cuttingDate: new Date().toISOString().split("T")[0],
    remarks: "",
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from("product_stock")
      .select("product_name, quantity, unit")
      .gt("quantity", 0)
      .order("product_name", { ascending: true });

    if (error) {
      console.error("Product loading error:", error);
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

  const selectedProduct = products.find(
    (product) => product.product_name === form.inputProduct
  );

  const availableQuantity = Number(selectedProduct?.quantity || 0);

  const inputQuantity = Number(form.inputQuantity) || 0;
  const outputQuantity = Number(form.outputQuantity) || 0;

  const wastageQuantity =
    inputQuantity > 0 && outputQuantity >= 0
      ? Math.max(inputQuantity - outputQuantity, 0)
      : 0;

  const isCustomOutput =
    form.outputProduct === "__CUSTOM__";

  const actualOutputProduct = isCustomOutput
    ? form.customOutputProduct.trim()
    : form.outputProduct.trim();

  const saveCutting = async (e) => {
    e.preventDefault();

    if (!form.inputProduct) {
      alert("Please select input product.");
      return;
    }

    if (!inputQuantity || inputQuantity <= 0) {
      alert("Please enter valid input quantity.");
      return;
    }

    if (inputQuantity > availableQuantity) {
      alert(
        `Insufficient stock. Available stock: ${availableQuantity.toFixed(
          2
        )} KG`
      );
      return;
    }

    if (!actualOutputProduct) {
      alert("Please select or enter output product.");
      return;
    }

    if (!outputQuantity || outputQuantity <= 0) {
      alert("Please enter valid output quantity.");
      return;
    }

    if (outputQuantity > inputQuantity) {
      alert(
        "Output quantity cannot be greater than input quantity."
      );
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.rpc("record_cutting", {
        p_input_product: form.inputProduct,
        p_input_quantity: inputQuantity,
        p_output_product: actualOutputProduct,
        p_output_quantity: outputQuantity,
        p_cutting_date: form.cuttingDate,
        p_remarks: form.remarks.trim() || null,
      });

      if (error) {
        throw error;
      }

      alert("Cutting record saved successfully.");

      setForm({
        inputProduct: "",
        inputQuantity: "",
        outputProduct: "",
        customOutputProduct: "",
        cuttingDate: new Date().toISOString().split("T")[0],
        remarks: "",
      });

      fetchProducts();
    } catch (error) {
      console.error("Cutting save error:", error);

      alert(
        `Failed to save cutting: ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Header
        title="Cutting"
        subtitle="Convert finished product into final product"
      />

      <main className="dashboard">
        <div className="form-card">

          <div className="table-header">
            <div>
              <h2>Cutting Entry</h2>

              <p className="subtitle">
                Record cutting output and wastage
              </p>
            </div>
          </div>

          <form
            className="stock-form"
            onSubmit={saveCutting}
          >
            <div className="form-grid">

              {/* Input Product */}
              <div className="field">
                <label>Input Product</label>

                <select
                  name="inputProduct"
                  value={form.inputProduct}
                  onChange={handleChange}
                >
                  <option value="">
                    Select product
                  </option>

                  {products.map((product) => (
                    <option
                      key={product.product_name}
                      value={product.product_name}
                    >
                      {product.product_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Available Stock */}
              <div className="field">
                <label>Available Stock</label>

                <input
                  type="text"
                  value={
                    selectedProduct
                      ? `${availableQuantity.toFixed(2)} KG`
                      : "—"
                  }
                  readOnly
                />
              </div>

              {/* Cutting Date */}
              <div className="field">
                <label>Cutting Date</label>

                <input
                  type="date"
                  name="cuttingDate"
                  value={form.cuttingDate}
                  onChange={handleChange}
                />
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
                  max={availableQuantity || undefined}
                  step="0.01"
                  placeholder="Enter input quantity"
                />
              </div>

              {/* Output Product */}
              <div className="field">
                <label>Output Product</label>

                <select
                  name="outputProduct"
                  value={form.outputProduct}
                  onChange={handleChange}
                >
                  <option value="">
                    Select product
                  </option>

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

              {/* Custom Output Product */}
              {isCustomOutput && (
                <div className="field">
                  <label>Custom Product Name</label>

                  <input
                    type="text"
                    name="customOutputProduct"
                    value={form.customOutputProduct}
                    onChange={handleChange}
                    placeholder="Enter final product name"
                  />
                </div>
              )}

              {/* Output Quantity */}
              <div className="field">
                <label>Output Quantity (KG)</label>

                <input
                  type="number"
                  name="outputQuantity"
                  value={form.outputQuantity}
                  onChange={handleChange}
                  min="0"
                  max={inputQuantity || undefined}
                  step="0.01"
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

                <strong>
                  {inputQuantity.toFixed(2)} KG
                </strong>
              </div>

              <div>
                <span>Output Quantity</span>

                <strong>
                  {outputQuantity.toFixed(2)} KG
                </strong>
              </div>

              <div>
                <span>Wastage</span>

                <strong>
                  {wastageQuantity.toFixed(2)} KG
                </strong>
              </div>

              <div>
                <span>Balance Check</span>

                <strong>
                  {inputQuantity > 0 &&
                  outputQuantity > 0 &&
                  outputQuantity <= inputQuantity &&
                  inputQuantity <= availableQuantity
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
              {loading
                ? "Saving..."
                : "Save Cutting"}
            </button>

          </form>

        </div>
      </main>
    </div>
  );
}

export default Cutting;