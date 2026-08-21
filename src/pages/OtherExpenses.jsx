import { useEffect, useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";

function OtherExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    expense_date: new Date().toISOString().split("T")[0],
    expense_name: "",
    amount: "",
    category: "",
    remarks: "",
  });

  const loadExpenses = async () => {
    const { data, error } = await supabase
      .from("other_expenses")
      .select("*")
      .order("expense_date", { ascending: false })
      .order("id", { ascending: false });

    if (error) {
      alert("Failed to load expenses: " + error.message);
      return;
    }

    setExpenses(data || []);
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const update = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const saveExpense = async (e) => {
    e.preventDefault();

    if (!form.expense_name.trim()) {
      alert("Expense name enter karo.");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      alert("Valid amount enter karo.");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("other_expenses")
      .insert([
        {
          expense_date: form.expense_date,
          expense_name: form.expense_name.trim(),
          amount: Number(form.amount),
          category: form.category.trim(),
          remarks: form.remarks.trim(),
        },
      ]);

    setLoading(false);

    if (error) {
      alert("Failed to save expense: " + error.message);
      return;
    }

    alert("Expense saved successfully!");

    setForm({
      expense_date: new Date().toISOString().split("T")[0],
      expense_name: "",
      amount: "",
      category: "",
      remarks: "",
    });

    loadExpenses();
  };

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const actionButtonStyle = {
    border: "1px solid #d5e0ed",
    borderRadius: "8px",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
  };

  const saveButtonStyle = {
    ...actionButtonStyle,
    background: "#1f5f95",
    color: "#fff",
    border: "1px solid #1f5f95",
    minWidth: "145px",
  };

  const refreshButtonStyle = {
    ...actionButtonStyle,
    background: "#fff",
    color: "#164f82",
    minWidth: "95px",
  };

  return (
    <div className="page-container">
      <Header
        title="Other Expenses"
        subtitle="Record and manage other business expenses"
      />

      <div className="page-content">
        {/* Header component already provides the Dashboard button.
            Do NOT add another back button here. */}

        <div className="summary-grid">
          <div className="summary-card">
            <span>Total Expenses</span>
            <strong>
              Rs.{" "}
              {totalExpenses.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>
        </div>

        <div className="form-card">
          <h2>Expense Entry</h2>
          <p>Record other business expenses</p>

          <form onSubmit={saveExpense}>
            <div className="form-grid">
              <div className="field">
                <label>Expense Date</label>
                <input
                  type="date"
                  value={form.expense_date}
                  onChange={(e) =>
                    update("expense_date", e.target.value)
                  }
                  required
                />
              </div>

              <div className="field">
                <label>Expense Name</label>
                <input
                  type="text"
                  value={form.expense_name}
                  onChange={(e) =>
                    update("expense_name", e.target.value)
                  }
                  placeholder="e.g. Electricity"
                  required
                />
              </div>

              <div className="field">
                <label>Amount (Rs.)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) =>
                    update("amount", e.target.value)
                  }
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div className="field">
                <label>Category</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) =>
                    update("category", e.target.value)
                  }
                  placeholder="e.g. Utility"
                />
              </div>

              <div className="field full-width">
                <label>Remarks</label>
                <input
                  type="text"
                  value={form.remarks}
                  onChange={(e) =>
                    update("remarks", e.target.value)
                  }
                  placeholder="Optional remarks"
                />
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: "22px",
              }}
            >
              <button
                type="submit"
                disabled={loading}
                style={{
                  ...saveButtonStyle,
                  opacity: loading ? 0.7 : 1,
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "Saving..." : "Save Expense"}
              </button>
            </div>
          </form>
        </div>

        <div className="table-card">
          <div className="table-header">
            <div>
              <h2>Expense History</h2>
              <p>Recorded other expenses</p>
            </div>

            <button
              type="button"
              onClick={loadExpenses}
              style={refreshButtonStyle}
            >
              Refresh
            </button>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Expense</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Remarks</th>
                </tr>
              </thead>

              <tbody>
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan="5">No expenses recorded</td>
                  </tr>
                ) : (
                  expenses.map((item) => (
                    <tr key={item.id}>
                      <td>{item.expense_date}</td>
                      <td>{item.expense_name}</td>
                      <td>{item.category || "-"}</td>
                      <td>
                        Rs.{" "}
                        {Number(item.amount || 0).toLocaleString(
                          "en-IN",
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }
                        )}
                      </td>
                      <td>{item.remarks || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OtherExpenses;