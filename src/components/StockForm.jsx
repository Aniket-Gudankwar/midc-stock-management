import { useState } from "react";
import { supabase } from "../supabase";

function StockForm({ stockType, onSaved }) {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    stock_name: "LL",
    entry_date: new Date().toISOString().split("T")[0],
    unit: "KG",
    quantity: "",
    kg_per_bag: "",
    rate_type: "",
    rate: "",
  });

  const update = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const changeUnit = (unit) => {
    setForm((prev) => ({
      ...prev,
      unit,
      kg_per_bag: "",
      rate_type: unit === "BAG" ? "PER_KG" : "",
    }));
  };

  const totalKg = () => {
    const quantity = Number(form.quantity) || 0;

    if (form.unit === "KG") return quantity;

    return quantity * (Number(form.kg_per_bag) || 0);
  };

  const totalRate = () => {
    const quantity = Number(form.quantity) || 0;
    const rate = Number(form.rate) || 0;

    if (form.unit === "KG") {
      return quantity * rate;
    }

    if (form.rate_type === "PER_BAG") {
      return quantity * rate;
    }

    return totalKg() * rate;
  };

  const preventWheel = (e) => {
    e.currentTarget.blur();
  };

  const save = async (e) => {
    e.preventDefault();

    const quantity = Number(form.quantity);
    const rate = Number(form.rate);

    if (!quantity || quantity <= 0) {
      alert("Quantity enter karo.");
      return;
    }

    if (form.unit === "BAG") {
      if (!Number(form.kg_per_bag)) {
        alert("KG per Bag enter karo.");
        return;
      }

      if (!form.rate_type) {
        alert("Rate Type select karo.");
        return;
      }
    }

    if (form.rate === "" || rate < 0) {
      alert("Rate enter karo.");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("stock_entries")
      .insert({
        stock_name: form.stock_name,
        stock_type: stockType,
        entry_date: form.entry_date,
        unit: form.unit,
        quantity,
        kg_per_bag:
          form.unit === "BAG"
            ? Number(form.kg_per_bag)
            : null,
        rate_type:
          form.unit === "BAG"
            ? form.rate_type
            : null,
        rate,
      });

    setLoading(false);

    if (error) {
      console.error(error);
      alert("Save failed: " + error.message);
      return;
    }

    alert(
      stockType === "OLD"
        ? "Old Stock saved successfully!"
        : "New Stock saved successfully!"
    );

    setForm({
      stock_name: "LL",
      entry_date: new Date().toISOString().split("T")[0],
      unit: "KG",
      quantity: "",
      kg_per_bag: "",
      rate_type: "",
      rate: "",
    });

    if (onSaved) {
      onSaved();
    }
  };

  return (
    <div className="form-card">
      <h2>
        {stockType === "OLD"
          ? "Add Old Stock"
          : "Add New Stock"}
      </h2>

      <form onSubmit={save} className="stock-form">
        <div className="form-grid">

          <div className="field">
            <label>Stock</label>

            <select
              value={form.stock_name}
              onChange={(e) =>
                update("stock_name", e.target.value)
              }
            >
              <option value="LL">LL</option>
              <option value="LD">LD</option>
              <option value="PP">PP</option>
            </select>
          </div>

          <div className="field">
            <label>Date</label>

            <input
              type="date"
              value={form.entry_date}
              onChange={(e) =>
                update("entry_date", e.target.value)
              }
              required
            />
          </div>

          <div className="field">
            <label>Unit</label>

            <select
              value={form.unit}
              onChange={(e) =>
                changeUnit(e.target.value)
              }
            >
              <option value="KG">KG</option>
              <option value="BAG">Bag</option>
            </select>
          </div>

          <div className="field">
            <label>
              {form.unit === "BAG"
                ? "Number of Bags"
                : "Quantity (KG)"}
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={form.quantity}
              onChange={(e) =>
                update("quantity", e.target.value)
              }
              onWheel={preventWheel}
              placeholder="Enter quantity"
              required
            />
          </div>

          {form.unit === "BAG" && (
            <div className="field">
              <label>KG per Bag</label>

              <input
                type="number"
                min="0"
                step="0.001"
                value={form.kg_per_bag}
                onChange={(e) =>
                  update(
                    "kg_per_bag",
                    e.target.value
                  )
                }
                onWheel={preventWheel}
                placeholder="e.g. 25"
                required
              />
            </div>
          )}

          {form.unit === "BAG" && (
            <div className="field">
              <label>Rate Type</label>

              <select
                value={form.rate_type}
                onChange={(e) =>
                  update(
                    "rate_type",
                    e.target.value
                  )
                }
              >
                <option value="PER_KG">
                  Per KG
                </option>

                <option value="PER_BAG">
                  Per Bag
                </option>
              </select>
            </div>
          )}

          <div className="field">
            <label>
              Rate{" "}
              {form.unit === "KG"
                ? "(per KG)"
                : form.rate_type === "PER_BAG"
                ? "(per Bag)"
                : "(per KG)"}
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={form.rate}
              onChange={(e) =>
                update("rate", e.target.value)
              }
              onWheel={preventWheel}
              placeholder="Enter rate"
              required
            />
          </div>
        </div>

        <div className="calculation-box">
          <div>
            <span>Total Quantity</span>
            <strong>
              {totalKg().toLocaleString()} KG
            </strong>
          </div>

          <div>
            <span>Total Rate</span>
            <strong>
              ₹ {totalRate().toLocaleString()}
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
            : stockType === "OLD"
            ? "Save Old Stock"
            : "Save New Stock"}
        </button>
      </form>
    </div>
  );
}

export default StockForm;