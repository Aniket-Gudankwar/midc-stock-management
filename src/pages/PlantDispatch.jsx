import { useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";

function PlantDispatch() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    stock_name: "LL",
    dispatch_date: new Date().toISOString().split("T")[0],
    unit: "KG",
    quantity: "",
    kg_per_bag: "",
    plant_name: "",
    remarks: "",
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
    }));
  };

  const totalKg =
    form.unit === "KG"
      ? Number(form.quantity) || 0
      : (Number(form.quantity) || 0) *
        (Number(form.kg_per_bag) || 0);

  const preventWheel = (e) => {
    e.currentTarget.blur();
  };

  const saveDispatch = async (e) => {
    e.preventDefault();

    const quantity = Number(form.quantity);

    if (!quantity || quantity <= 0) {
      alert("Quantity enter karo.");
      return;
    }

    if (
      form.unit === "BAG" &&
      (!Number(form.kg_per_bag) ||
        Number(form.kg_per_bag) <= 0)
    ) {
      alert("KG per Bag enter karo.");
      return;
    }

    // Plant Name OPTIONAL hai.
    // Yahan koi validation nahi hai.

    setLoading(true);

    const { error } = await supabase
      .from("stock_dispatches")
      .insert({
        stock_name: form.stock_name,
        dispatch_date: form.dispatch_date,
        unit: form.unit,
        quantity: quantity,
        kg_per_bag:
          form.unit === "BAG"
            ? Number(form.kg_per_bag)
            : null,
        plant_name: form.plant_name.trim() || null,
        remarks: form.remarks.trim() || null,
      });

    setLoading(false);

    if (error) {
      console.error(error);

      alert(
        "Dispatch save failed: " +
          error.message
      );

      return;
    }

    alert("Plant dispatch saved successfully!");

    setForm({
      stock_name: "LL",
      dispatch_date: new Date()
        .toISOString()
        .split("T")[0],
      unit: "KG",
      quantity: "",
      kg_per_bag: "",
      plant_name: "",
      remarks: "",
    });
  };

  return (
    <div className="app">
      <Header
        title="Plant Dispatch"
        subtitle="Send stock to plant"
      />

      <main className="dashboard">

        <div className="form-card">

          <h2>Plant Stock Dispatch</h2>

          <form
            onSubmit={saveDispatch}
            className="stock-form"
          >

            <div className="form-grid">

              <div className="field">
                <label>Stock</label>

                <select
                  value={form.stock_name}
                  onChange={(e) =>
                    update(
                      "stock_name",
                      e.target.value
                    )
                  }
                >
                  <option value="LL">LL</option>
                  <option value="LD">LD</option>
                  <option value="PP">PP</option>
                </select>
              </div>

              <div className="field">
                <label>Dispatch Date</label>

                <input
                  type="date"
                  value={form.dispatch_date}
                  onChange={(e) =>
                    update(
                      "dispatch_date",
                      e.target.value
                    )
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
                    update(
                      "quantity",
                      e.target.value
                    )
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

              <div className="field">
                <label>Plant Name (Optional)</label>

                <input
                  type="text"
                  value={form.plant_name}
                  onChange={(e) =>
                    update(
                      "plant_name",
                      e.target.value
                    )
                  }
                  placeholder="Optional"
                />
              </div>

              <div className="field">
                <label>Remarks (Optional)</label>

                <input
                  type="text"
                  value={form.remarks}
                  onChange={(e) =>
                    update(
                      "remarks",
                      e.target.value
                    )
                  }
                  placeholder="Optional"
                />
              </div>

            </div>

            <div className="calculation-box">

              <div>
                <span>Dispatch Quantity</span>

                <strong>
                  {totalKg.toLocaleString()} KG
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
                : "Send to Plant"}
            </button>

          </form>

        </div>

      </main>
    </div>
  );
}

export default PlantDispatch;