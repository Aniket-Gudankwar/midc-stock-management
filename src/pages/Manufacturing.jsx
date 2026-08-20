import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import Header from "../components/Header";

const MAIN_PLANT = "Main Plant";

function Manufacturing() {
  const [availableStocks, setAvailableStocks] = useState([]);
  const [products, setProducts] = useState([]);

  const [loadingStocks, setLoadingStocks] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    processStage: "Manufacturing",
    inputStock: "",
    inputQuantity: "",
    productionDate: new Date().toISOString().split("T")[0],
    productName: "",
    customProductName: "",
    outputQuantity: "",
    remarks: "",
  });

  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    fetchAvailableStocks();
  }, [form.processStage]);

  // --------------------------------------------------
  // FETCH EXISTING PRODUCTS
  // --------------------------------------------------

  const fetchProducts = async () => {
    setLoadingProducts(true);

    try {
      const { data, error } = await supabase
        .from("product_stock")
        .select("product_name, total_quantity, quantity")
        .gt("total_quantity", 0)
        .order("product_name", {
          ascending: true,
        });

      if (error) {
        throw error;
      }

      setProducts(data || []);
    } catch (error) {
      console.error("Error loading products:", error);
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  // --------------------------------------------------
  // FETCH AVAILABLE INPUT STOCK
  // --------------------------------------------------

  const fetchAvailableStocks = async () => {
    setLoadingStocks(true);

    try {
      // ----------------------------------------------
      // MANUFACTURING
      // Input comes from plant pending stock
      // ----------------------------------------------

      if (form.processStage === "Manufacturing") {
        const { data, error } = await supabase
          .from("plant_stock_summary")
          .select("stock_name, pending_kg")
          .gt("pending_kg", 0)
          .order("stock_name", {
            ascending: true,
          });

        if (error) {
          throw error;
        }

        setAvailableStocks(data || []);
      }

      // ----------------------------------------------
      // CUTTING
      // Input comes from product stock
      // ----------------------------------------------

      else if (form.processStage === "Cutting") {
        const { data, error } = await supabase
          .from("product_stock")
          .select(
            "product_name, total_quantity, quantity"
          )
          .gt("total_quantity", 0)
          .order("product_name", {
            ascending: true,
          });

        if (error) {
          throw error;
        }

        const cuttingStocks = (data || []).map(
          (item) => ({
            stock_name: item.product_name,
            pending_kg: Number(
              item.total_quantity ??
              item.quantity ??
              0
            ),
          })
        );

        setAvailableStocks(cuttingStocks);
      }
    } catch (error) {
      console.error(
        "Error loading available stock:",
        error
      );

      setAvailableStocks([]);
    } finally {
      setLoadingStocks(false);
    }
  };

  // --------------------------------------------------
  // HANDLE INPUT CHANGE
  // --------------------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Process stage change:
    // reset input stock and quantities
    if (name === "processStage") {
      setForm((prev) => ({
        ...prev,
        processStage: value,
        inputStock: "",
        inputQuantity: "",
        outputQuantity: "",
        productName: "",
        customProductName: "",
      }));
    }

    // Input stock change:
    // reset input quantity
    if (name === "inputStock") {
      setForm((prev) => ({
        ...prev,
        inputStock: value,
        inputQuantity: "",
      }));
    }
  };

  // --------------------------------------------------
  // SELECTED STOCK
  // --------------------------------------------------

  const selectedStock = availableStocks.find(
    (stock) =>
      stock.stock_name === form.inputStock
  );

  const availableQuantity = Number(
    selectedStock?.pending_kg || 0
  );

  // --------------------------------------------------
  // CALCULATIONS
  // --------------------------------------------------

  const inputQuantity =
    Number(form.inputQuantity) || 0;

  const outputQuantity =
    Number(form.outputQuantity) || 0;

  const wastageQuantity =
    inputQuantity > 0
      ? Math.max(
          inputQuantity - outputQuantity,
          0
        )
      : 0;

  const balanceValid =
    inputQuantity > 0 &&
    outputQuantity > 0 &&
    outputQuantity <= inputQuantity &&
    inputQuantity <= availableQuantity;

  // --------------------------------------------------
  // CUSTOM PRODUCT
  // --------------------------------------------------

  const isCustomProduct =
    form.productName === "__CUSTOM__";

  const actualProductName = isCustomProduct
    ? form.customProductName.trim()
    : form.productName.trim();

  // --------------------------------------------------
  // SAVE MANUFACTURING
  // --------------------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ----------------------------------------------
    // PROCESS VALIDATION
    // ----------------------------------------------

    if (!form.inputStock) {
      alert("Please select input stock.");
      return;
    }

    if (
      !form.inputQuantity ||
      inputQuantity <= 0
    ) {
      alert(
        "Please enter a valid input quantity."
      );
      return;
    }

    if (availableQuantity <= 0) {
      alert(
        "Selected stock has no available quantity."
      );
      return;
    }

    if (inputQuantity > availableQuantity) {
      alert(
        `Insufficient stock.\n\nAvailable: ${availableQuantity.toFixed(
          2
        )} KG\nRequested: ${inputQuantity.toFixed(
          2
        )} KG`
      );

      return;
    }

    // ----------------------------------------------
    // PRODUCT VALIDATION
    // ----------------------------------------------

    if (!actualProductName) {
      alert(
        "Please select or enter an output product."
      );

      return;
    }

    // ----------------------------------------------
    // OUTPUT VALIDATION
    // ----------------------------------------------

    if (
      !form.outputQuantity ||
      outputQuantity <= 0
    ) {
      alert(
        "Please enter a valid output quantity."
      );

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
      // --------------------------------------------
      // DATABASE RPC
      // --------------------------------------------

      const { error } = await supabase.rpc(
        "record_manufacturing",
        {
          p_product_name:
            actualProductName,

          p_production_date:
            form.productionDate,

          p_input_stock:
            form.inputStock,

          p_input_quantity:
            inputQuantity,

          p_output_quantity:
            outputQuantity,

          p_wastage_quantity:
            wastageQuantity,

          p_unit: "KG",

          // Single plant
          p_plant_name:
            MAIN_PLANT,

          p_remarks:
            form.remarks.trim() || null,

          p_process_stage:
            form.processStage,
        }
      );

      if (error) {
        throw error;
      }

      // --------------------------------------------
      // SUCCESS
      // --------------------------------------------

      alert(
        `${form.processStage} saved successfully!\n\n` +
        `Input: ${inputQuantity.toFixed(
          2
        )} KG\n` +
        `Output: ${outputQuantity.toFixed(
          2
        )} KG\n` +
        `Wastage: ${wastageQuantity.toFixed(
          2
        )} KG`
      );

      // --------------------------------------------
      // RESET FORM
      // --------------------------------------------

      setForm({
        processStage: "Manufacturing",
        inputStock: "",
        inputQuantity: "",
        productionDate:
          new Date()
            .toISOString()
            .split("T")[0],
        productName: "",
        customProductName: "",
        outputQuantity: "",
        remarks: "",
      });

      // Refresh stock/product data
      await fetchAvailableStocks();
      await fetchProducts();
    } catch (error) {
      console.error(
        "Manufacturing save error:",
        error
      );

      alert(
        `Failed to save ${form.processStage}:\n${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="app">
      <Header
        title="Manufacturing"
        subtitle="Convert plant material into finished products"
      />

      <main className="dashboard">
        <div className="form-card">

          {/* HEADER */}

          <div className="table-header">
            <div>
              <h2>Manufacturing Entry</h2>

              <p className="subtitle">
                Record production, output and wastage
              </p>
            </div>
          </div>

          <form
            className="stock-form"
            onSubmit={handleSubmit}
          >

            <div className="form-grid">

              {/* ---------------------------------- */}
              {/* PRODUCTION DATE */}
              {/* ---------------------------------- */}

              <div className="field">
                <label>
                  Production Date
                </label>

                <input
                  type="date"
                  name="productionDate"
                  value={
                    form.productionDate
                  }
                  onChange={handleChange}
                  required
                />
              </div>

              {/* ---------------------------------- */}
              {/* PROCESS STAGE */}
              {/* ---------------------------------- */}

              <div className="field">
                <label>
                  Process Stage
                </label>

                <select
                  name="processStage"
                  value={
                    form.processStage
                  }
                  onChange={handleChange}
                >
                  <option value="Manufacturing">
                    Manufacturing
                  </option>

                  <option value="Cutting">
                    Cutting
                  </option>
                </select>
              </div>

              {/* ---------------------------------- */}
              {/* INPUT STOCK */}
              {/* ---------------------------------- */}

              <div className="field">
                <label>
                  Input Stock
                  {loadingStocks &&
                    " (Loading...)"}
                </label>

                <select
                  name="inputStock"
                  value={
                    form.inputStock
                  }
                  onChange={handleChange}
                  disabled={
                    loadingStocks
                  }
                  required
                >
                  <option value="">
                    Select available stock
                  </option>

                  {availableStocks.map(
                    (stock) => (
                      <option
                        key={
                          stock.stock_name
                        }
                        value={
                          stock.stock_name
                        }
                      >
                        {
                          stock.stock_name
                        }{" "}
                        —{" "}
                        {Number(
                          stock.pending_kg ||
                            0
                        ).toFixed(2)}{" "}
                        KG
                      </option>
                    )
                  )}
                </select>

                {!loadingStocks &&
                  availableStocks.length ===
                    0 && (
                    <small>
                      No available stock found.
                    </small>
                  )}
              </div>

              {/* ---------------------------------- */}
              {/* AVAILABLE QUANTITY */}
              {/* ---------------------------------- */}

              {form.inputStock && (
                <div className="field">
                  <label>
                    Available Quantity
                  </label>

                  <input
                    type="text"
                    value={`${availableQuantity.toFixed(
                      2
                    )} KG`}
                    readOnly
                  />
                </div>
              )}

              {/* ---------------------------------- */}
              {/* INPUT QUANTITY */}
              {/* ---------------------------------- */}

              <div className="field">
                <label>
                  Input Quantity (KG)
                </label>

                <input
                  type="number"
                  name="inputQuantity"
                  value={
                    form.inputQuantity
                  }
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  max={
                    availableQuantity ||
                    undefined
                  }
                  placeholder="Enter input quantity"
                  required
                />
              </div>

              {/* ---------------------------------- */}
              {/* OUTPUT PRODUCT */}
              {/* ---------------------------------- */}

              <div className="field">
                <label>
                  Output Product
                </label>

                <select
                  name="productName"
                  value={
                    form.productName
                  }
                  onChange={handleChange}
                  disabled={
                    loadingProducts
                  }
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

                  <option value="__CUSTOM__">
                    + Custom Product
                  </option>
                </select>
              </div>

              {/* ---------------------------------- */}
              {/* CUSTOM PRODUCT */}
              {/* ---------------------------------- */}

              {isCustomProduct && (
                <div className="field">
                  <label>
                    Product Name
                  </label>

                  <input
                    type="text"
                    name="customProductName"
                    value={
                      form.customProductName
                    }
                    onChange={handleChange}
                    placeholder="Enter product name"
                    required
                  />
                </div>
              )}

              {/* ---------------------------------- */}
              {/* OUTPUT */}
              {/* ---------------------------------- */}

              <div className="field">
                <label>
                  Output Quantity (KG)
                </label>

                <input
                  type="number"
                  name="outputQuantity"
                  value={
                    form.outputQuantity
                  }
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  max={
                    inputQuantity ||
                    undefined
                  }
                  placeholder="Enter output quantity"
                  required
                />
              </div>

              {/* ---------------------------------- */}
              {/* REMARKS */}
              {/* ---------------------------------- */}

              <div className="field">
                <label>
                  Remarks
                </label>

                <input
                  type="text"
                  name="remarks"
                  value={
                    form.remarks
                  }
                  onChange={handleChange}
                  placeholder="Optional remarks"
                />
              </div>
            </div>

            {/* ------------------------------------ */}
            {/* CALCULATION */}
            {/* ------------------------------------ */}

            <div className="calculation-box">

              <div>
                <span>
                  Available
                </span>

                <strong>
                  {availableQuantity.toFixed(
                    2
                  )}{" "}
                  KG
                </strong>
              </div>

              <div>
                <span>
                  Input
                </span>

                <strong>
                  {inputQuantity.toFixed(
                    2
                  )}{" "}
                  KG
                </strong>
              </div>

              <div>
                <span>
                  Output
                </span>

                <strong>
                  {outputQuantity.toFixed(
                    2
                  )}{" "}
                  KG
                </strong>
              </div>

              <div>
                <span>
                  Wastage
                </span>

                <strong>
                  {wastageQuantity.toFixed(
                    2
                  )}{" "}
                  KG
                </strong>
              </div>

              <div>
                <span>
                  Balance Check
                </span>

                <strong>
                  {balanceValid
                    ? "✓ Valid"
                    : "—"}
                </strong>
              </div>
            </div>

            {/* ------------------------------------ */}
            {/* SAVE */}
            {/* ------------------------------------ */}

            <button
              type="submit"
              className="save-button"
              disabled={
                loading ||
                loadingStocks ||
                availableQuantity <= 0
              }
            >
              {loading
                ? "Saving..."
                : `Save ${form.processStage}`}
            </button>

          </form>
        </div>
      </main>
    </div>
  );
}

export default Manufacturing;