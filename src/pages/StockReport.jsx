import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function StockReport() {
  const [entries, setEntries] = useState([]);

  const [currentStock, setCurrentStock] = useState({
    LL: 0,
    LD: 0,
    PP: 0,
  });

  const [stockFilter, setStockFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const loadEntries = async () => {
    // =========================
    // STOCK ENTRIES
    // =========================

    const {
      data: stockData,
      error: stockError,
    } = await supabase
      .from("stock_entries")
      .select("*")
      .order("entry_date", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      });

    if (stockError) {
      console.error("Stock error:", stockError);
      alert("Stock data load failed: " + stockError.message);
      return;
    }

    // =========================
    // PLANT DISPATCH
    // =========================

    const {
      data: dispatchData,
      error: dispatchError,
    } = await supabase
      .from("stock_dispatches")
      .select("*")
      .order("dispatch_date", {
        ascending: false,
      });

    if (dispatchError) {
      console.error(
        "Dispatch error:",
        dispatchError
      );

      alert(
        "Dispatch data load failed: " +
          dispatchError.message
      );

      return;
    }

    setEntries(stockData || []);

    // =========================
    // CURRENT STOCK CALCULATION
    // STOCK - PLANT DISPATCH
    // =========================

    const current = {
      LL: 0,
      LD: 0,
      PP: 0,
    };

    // OLD + NEW STOCK
    (stockData || []).forEach((item) => {
      if (current[item.stock_name] !== undefined) {
        current[item.stock_name] += Number(
          item.total_kg || 0
        );
      }
    });

    // MINUS PLANT DISPATCH
    (dispatchData || []).forEach((item) => {
      if (current[item.stock_name] !== undefined) {
        current[item.stock_name] -= Number(
          item.total_kg || 0
        );
      }
    });

    setCurrentStock(current);
  };

  useEffect(() => {
    loadEntries();
  }, []);

  // =========================
  // FILTERED STOCK ENTRIES
  // =========================

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (
        stockFilter !== "ALL" &&
        entry.stock_name !== stockFilter
      ) {
        return false;
      }

      if (
        typeFilter !== "ALL" &&
        entry.stock_type !== typeFilter
      ) {
        return false;
      }

      if (
        fromDate &&
        entry.entry_date < fromDate
      ) {
        return false;
      }

      if (
        toDate &&
        entry.entry_date > toDate
      ) {
        return false;
      }

      return true;
    });
  }, [
    entries,
    stockFilter,
    typeFilter,
    fromDate,
    toDate,
  ]);

  // =========================
  // FILTER TOTALS
  // =========================

  const totalKg = filtered.reduce(
    (sum, item) =>
      sum + Number(item.total_kg || 0),
    0
  );

  const totalAmount = filtered.reduce(
    (sum, item) =>
      sum + Number(item.total_rate || 0),
    0
  );

  // =========================
  // PDF GENERATION
  // =========================

  const generatePDF = (type) => {
    const doc = new jsPDF();

    // =========================
    // PDF HEADER
    // =========================

    doc.setFontSize(18);

    doc.text(
      "MIDC Stock Management",
      14,
      18
    );

    // =========================
    // CURRENT STOCK PDF
    // =========================

    if (type === "CURRENT") {
      doc.setFontSize(13);

      doc.text(
        "Current Stock Report",
        14,
        28
      );

      const ll = Number(
        currentStock.LL || 0
      );

      const ld = Number(
        currentStock.LD || 0
      );

      const pp = Number(
        currentStock.PP || 0
      );

      const total = ll + ld + pp;

      autoTable(doc, {
        startY: 35,

        head: [
          [
            "Stock",
            "Current Stock",
          ],
        ],

        body: [
          [
            "LL",
            `${ll.toLocaleString()} KG`,
          ],
          [
            "LD",
            `${ld.toLocaleString()} KG`,
          ],
          [
            "PP",
            `${pp.toLocaleString()} KG`,
          ],
          [
            "TOTAL",
            `${total.toLocaleString()} KG`,
          ],
        ],
      });

      doc.save(
        "MIDC-Current-Stock.pdf"
      );

      return;
    }

    // =========================
    // HISTORY / COMPLETE PDF
    // =========================

    const pdfData =
      type === "HISTORY"
        ? filtered
        : entries;

    doc.setFontSize(13);

    doc.text(
      type === "HISTORY"
        ? "Stock History Report"
        : "Complete Stock Report",
      14,
      28
    );

    autoTable(doc, {
      startY: 35,

      head: [
        [
          "Date",
          "Type",
          "Stock",
          "Unit",
          "Qty",
          "Total KG",
          "Rate",
          "Total",
        ],
      ],

      body: pdfData.map((item) => {
        let rateText = "";
        let totalText = "";

        if (item.rate !== null && item.rate !== undefined) {
          rateText = `Rs. ${Number(
            item.rate
          ).toLocaleString()}`;
        }

        if (
          item.total_rate !== null &&
          item.total_rate !== undefined
        ) {
          totalText = `Rs. ${Number(
            item.total_rate
          ).toLocaleString()}`;
        }

        return [
          item.entry_date || "",
          item.stock_type || "",
          item.stock_name || "",
          item.unit || "",
          item.quantity ?? "",
          `${Number(
            item.total_kg || 0
          ).toLocaleString()} KG`,
          rateText,
          totalText,
        ];
      }),
    });

    const pdfTotalKg = pdfData.reduce(
      (sum, item) =>
        sum + Number(item.total_kg || 0),
      0
    );

    const pdfTotalAmount = pdfData.reduce(
      (sum, item) =>
        sum + Number(item.total_rate || 0),
      0
    );

    const finalY =
      doc.lastAutoTable &&
      doc.lastAutoTable.finalY
        ? doc.lastAutoTable.finalY
        : 35;

    doc.setFontSize(11);

    doc.text(
      `Total KG: ${pdfTotalKg.toLocaleString()} KG`,
      14,
      finalY + 10
    );

    doc.text(
      `Total Amount: Rs. ${pdfTotalAmount.toLocaleString()}`,
      14,
      finalY + 18
    );

    doc.save(
      type === "HISTORY"
        ? "MIDC-Stock-History.pdf"
        : "MIDC-Complete-Report.pdf"
    );
  };

  // =========================
  // PAGE
  // =========================

  return (
    <div className="app">
      <Header
        title="Stock Report"
        subtitle="View and download stock reports"
      />

      <main className="dashboard">

        {/* =========================
            CURRENT STOCK SUMMARY
        ========================= */}

        <div className="stock-summary">

          <div className="summary-card">
            <span>LL Current Stock</span>

            <strong>
              {Number(
                currentStock.LL || 0
              ).toLocaleString()} KG
            </strong>
          </div>

          <div className="summary-card">
            <span>LD Current Stock</span>

            <strong>
              {Number(
                currentStock.LD || 0
              ).toLocaleString()} KG
            </strong>
          </div>

          <div className="summary-card">
            <span>PP Current Stock</span>

            <strong>
              {Number(
                currentStock.PP || 0
              ).toLocaleString()} KG
            </strong>
          </div>

        </div>

        {/* =========================
            FILTERS
        ========================= */}

        <div className="form-card">
          <h2>Report Filters</h2>

          <div className="form-grid">

            <div className="field">
              <label>Stock</label>

              <select
                value={stockFilter}
                onChange={(e) =>
                  setStockFilter(e.target.value)
                }
              >
                <option value="ALL">
                  All
                </option>

                <option value="LL">
                  LL
                </option>

                <option value="LD">
                  LD
                </option>

                <option value="PP">
                  PP
                </option>
              </select>
            </div>

            <div className="field">
              <label>Stock Type</label>

              <select
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value)
                }
              >
                <option value="ALL">
                  All
                </option>

                <option value="OLD">
                  Old Stock
                </option>

                <option value="NEW">
                  New Stock
                </option>
              </select>
            </div>

            <div className="field">
              <label>From Date</label>

              <input
                type="date"
                value={fromDate}
                onChange={(e) =>
                  setFromDate(e.target.value)
                }
              />
            </div>

            <div className="field">
              <label>To Date</label>

              <input
                type="date"
                value={toDate}
                onChange={(e) =>
                  setToDate(e.target.value)
                }
              />
            </div>

          </div>
        </div>

        {/* =========================
            PDF BUTTONS
        ========================= */}

        <div className="form-card">
          <h2>Download PDF</h2>

          <div className="pdf-buttons">

            <button
              className="save-button"
              onClick={() =>
                generatePDF("CURRENT")
              }
            >
              📄 Current Stock
            </button>

            <button
              className="save-button"
              onClick={() =>
                generatePDF("HISTORY")
              }
            >
              📄 Stock History
            </button>

            <button
              className="save-button"
              onClick={() =>
                generatePDF("COMPLETE")
              }
            >
              📄 Complete Report
            </button>

          </div>
        </div>

        {/* =========================
            REPORT SUMMARY
        ========================= */}

        <div className="form-card">

          <div className="table-header">

            <div>
              <h2>Stock Entries</h2>

              <p>
                {filtered.length} records found
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={loadEntries}
            >
              Refresh
            </button>

          </div>

          <div className="calculation-box">

            <div>
              <span>Total KG</span>

              <strong>
                {totalKg.toLocaleString()} KG
              </strong>
            </div>

            <div>
              <span>Total Amount</span>

              <strong>
                Rs.{" "}
                {totalAmount.toLocaleString()}
              </strong>
            </div>

          </div>

          {/* =========================
              TABLE
          ========================= */}

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Stock</th>
                  <th>Unit</th>
                  <th>Quantity</th>
                  <th>Total KG</th>
                  <th>Rate</th>
                  <th>Total Rate</th>
                </tr>
              </thead>

              <tbody>

                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      style={{
                        textAlign: "center",
                        padding: "30px",
                      }}
                    >
                      No records found
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry) => (
                    <tr key={entry.id}>

                      <td>
                        {entry.entry_date}
                      </td>

                      <td>
                        {entry.stock_type}
                      </td>

                      <td>
                        {entry.stock_name}
                      </td>

                      <td>
                        {entry.unit}
                      </td>

                      <td>
                        {entry.quantity}
                      </td>

                      <td>
                        {Number(
                          entry.total_kg || 0
                        ).toLocaleString()} KG
                      </td>

                      <td>
                        Rs.{" "}
                        {Number(
                          entry.rate || 0
                        ).toLocaleString()}
                      </td>

                      <td>
                        Rs.{" "}
                        {Number(
                          entry.total_rate || 0
                        ).toLocaleString()}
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

export default StockReport;