import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function StockReport() {
  const [entries, setEntries] = useState([]);
  const [dispatches, setDispatches] = useState([]);
  const [processHistory, setProcessHistory] = useState([]);
  const [wastage, setWastage] = useState([]);
  const [productStock, setProductStock] = useState([]);
  const [sales, setSales] = useState([]);
const [expenses, setExpenses] = useState([]);

  const [currentStock, setCurrentStock] = useState({
    LL: 0,
    LD: 0,
    PP: 0,
  });

  const [stockFilter, setStockFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [loading, setLoading] = useState(false);

  // =========================================================
  // LOAD ALL REPORT DATA
  // =========================================================

  const loadEntries = async () => {
    setLoading(true);

    try {
      // -------------------------------------------------------
      // STOCK ENTRIES
      // -------------------------------------------------------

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
        throw new Error(
          "Stock data: " + stockError.message
        );
      }

      // -------------------------------------------------------
      // PLANT DISPATCH
      // -------------------------------------------------------

      const {
        data: dispatchData,
        error: dispatchError,
      } = await supabase
        .from("stock_dispatches")
        .select("*")
        .order("dispatch_date", {
          ascending: false,
        })
        .order("id", {
          ascending: false,
        });

      if (dispatchError) {
        throw new Error(
          "Dispatch data: " +
            dispatchError.message
        );
      }

      // -------------------------------------------------------
      // MANUFACTURING + CUTTING HISTORY
      // -------------------------------------------------------

      const {
        data: processData,
        error: processError,
      } = await supabase
        .from("manufacturing_outputs")
        .select("*")
        .order("production_date", {
          ascending: false,
        })
        .order("id", {
          ascending: false,
        });

      if (processError) {
        throw new Error(
          "Manufacturing/Cutting data: " +
            processError.message
        );
      }

      // -------------------------------------------------------
      // WASTAGE
      // -------------------------------------------------------

      const {
        data: wastageData,
        error: wastageError,
      } = await supabase
        .from("production_wastage")
        .select("*")
        .order("wastage_date", {
          ascending: false,
        })
        .order("id", {
          ascending: false,
        });

      if (wastageError) {
        throw new Error(
          "Wastage data: " +
            wastageError.message
        );
      }

      // -------------------------------------------------------
      // FINISHED PRODUCT STOCK
      // -------------------------------------------------------

      const {
        data: productData,
        error: productError,
      } = await supabase
        .from("product_stock")
        .select(
          "product_name, quantity, unit, updated_at"
        )
        .order("product_name", {
          ascending: true,
        });

      if (productError) {
        throw new Error(
          "Product stock data: " +
            productError.message
        );
      }

            // -------------------------------------------------------
      // SALES
      // -------------------------------------------------------

      const {
        data: salesData,
        error: salesError,
      } = await supabase
        .from("sales")
        .select("*")
        .order("sale_date", {
          ascending: false,
        })
        .order("id", {
          ascending: false,
        });

      if (salesError) {
        throw new Error(
          "Sales data: " +
            salesError.message
        );
      }

      // -------------------------------------------------------
      // OTHER EXPENSES
      // -------------------------------------------------------

      const {
        data: expensesData,
        error: expensesError,
      } = await supabase
        .from("other_expenses")
        .select("*")
        .order("expense_date", {
          ascending: false,
        })
        .order("id", {
          ascending: false,
        });

      if (expensesError) {
        throw new Error(
          "Expenses data: " +
            expensesError.message
        );
      }

      setEntries(stockData || []);
      setDispatches(dispatchData || []);
      setProcessHistory(processData || []);
      setWastage(wastageData || []);
      setProductStock(productData || []);
      setSales(salesData || []);
      setExpenses(expensesData || []);


      // =======================================================
      // CURRENT RAW MATERIAL STOCK
      // =======================================================

      const current = {
        LL: 0,
        LD: 0,
        PP: 0,
      };

      // ADD OLD + NEW STOCK
      (stockData || []).forEach((item) => {
        if (
          current[item.stock_name] !==
          undefined
        ) {
          current[item.stock_name] += Number(
            item.total_kg || 0
          );
        }
      });

      // SUBTRACT PLANT DISPATCH
      (dispatchData || []).forEach((item) => {
        if (
          current[item.stock_name] !==
          undefined
        ) {
          current[item.stock_name] -= Number(
            item.total_kg || 0
          );
        }
      });

      setCurrentStock(current);
    } catch (error) {
      console.error(
        "Report loading error:",
        error
      );

      alert(
        "Report loading failed: " +
          error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  // =========================================================
  // FILTER STOCK ENTRIES
  // =========================================================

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

  // =========================================================
  // FILTER DISPATCHES
  // =========================================================

  const filteredDispatches = useMemo(() => {
    return dispatches.filter((item) => {
      if (
        stockFilter !== "ALL" &&
        item.stock_name !== stockFilter
      ) {
        return false;
      }

      if (
        fromDate &&
        item.dispatch_date < fromDate
      ) {
        return false;
      }

      if (
        toDate &&
        item.dispatch_date > toDate
      ) {
        return false;
      }

      return true;
    });
  }, [
    dispatches,
    stockFilter,
    fromDate,
    toDate,
  ]);

  // =========================================================
  // FILTER PROCESS HISTORY
  // =========================================================

  const filteredProcessHistory = useMemo(() => {
    return processHistory.filter((item) => {
      if (
        fromDate &&
        item.production_date < fromDate
      ) {
        return false;
      }

      if (
        toDate &&
        item.production_date > toDate
      ) {
        return false;
      }

      return true;
    });
  }, [
    processHistory,
    fromDate,
    toDate,
  ]);

  // =========================================================
  // FILTER WASTAGE
  // =========================================================

  const filteredWastage = useMemo(() => {
    return wastage.filter((item) => {
      if (
        fromDate &&
        item.wastage_date < fromDate
      ) {
        return false;
      }

      if (
        toDate &&
        item.wastage_date > toDate
      ) {
        return false;
      }

      return true;
    });
  }, [
    wastage,
    fromDate,
    toDate,
  ]);

  const filteredSales = useMemo(() => {
  return sales.filter((item) => {
    if (fromDate && item.sale_date < fromDate) {
      return false;
    }

    if (toDate && item.sale_date > toDate) {
      return false;
    }

    return true;
  });
}, [sales, fromDate, toDate]);

const filteredExpenses = useMemo(() => {
  return expenses.filter((item) => {
    if (fromDate && item.expense_date < fromDate) {
      return false;
    }

    if (toDate && item.expense_date > toDate) {
      return false;
    }

    return true;
  });
}, [expenses, fromDate, toDate]);

  // =========================================================
  // TOTALS
  // =========================================================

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

  const grossIncome = filteredSales.reduce(
  (sum, item) =>
    sum + Number(item.total_amount || 0),
  0
);

const totalExpenses = filteredExpenses.reduce(
  (sum, item) =>
    sum + Number(item.amount || 0),
  0
);

const netProfit =
  grossIncome - totalExpenses;

  const totalWastage =
    filteredWastage.reduce(
      (sum, item) =>
        sum + Number(item.quantity || 0),
      0
    );

  // =========================================================
  // PDF HELPERS
  // =========================================================

  const formatNumber = (value) => {
    return Number(value || 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };

  const addSectionTitle = (
    doc,
    title,
    y
  ) => {
    doc.setFontSize(13);
    doc.setFont(undefined, "bold");
    doc.text(title, 14, y);

    doc.setFont(undefined, "normal");

    return y + 7;
  };

  // =========================================================
  // CURRENT STOCK PDF
  // =========================================================

  const generateCurrentPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.setFont(undefined, "bold");

    doc.text(
      "Hariom Industries Pvt. Ltd",
      14,
      18
    );

    doc.setFontSize(13);
    doc.setFont(undefined, "normal");

    doc.text(
      "Current Raw Material Stock Report",
      14,
      28
    );

    const ll = Number(currentStock.LL || 0);
    const ld = Number(currentStock.LD || 0);
    const pp = Number(currentStock.PP || 0);

    const total = ll + ld + pp;

    autoTable(doc, {
      startY: 35,

      head: [
        [
          "Stock Material",
          "Available Stock",
          "Unit",
        ],
      ],

      body: [
        ["LL", formatNumber(ll), "KG"],
        ["LD", formatNumber(ld), "KG"],
        ["PP", formatNumber(pp), "KG"],
        [
          "TOTAL",
          formatNumber(total),
          "KG",
        ],
      ],

      styles: {
        fontSize: 10,
      },

      headStyles: {
        fontStyle: "bold",
      },
    });

    let y =
      doc.lastAutoTable.finalY + 15;

    // Finished Product Stock
    y = addSectionTitle(
      doc,
      "Finished Product Stock",
      y
    );

    autoTable(doc, {
      startY: y,

      head: [
        [
          "Product",
          "Available Quantity",
          "Unit",
        ],
      ],

      body: productStock.map((item) => [
        item.product_name || "",
        formatNumber(item.quantity),
        item.unit || "KG",
      ]),

      styles: {
        fontSize: 10,
      },

      headStyles: {
        fontStyle: "bold",
      },
    });

    doc.save(
      "MIDC-Current-Stock-Report.pdf"
    );
  };

  // =========================================================
  // STOCK HISTORY PDF
  // =========================================================

  const generateHistoryPDF = () => {
    const doc = new jsPDF(
      "landscape"
    );

    doc.setFontSize(18);
    doc.setFont(undefined, "bold");

    doc.text(
      "Hariom Industries Pvt. Ltd",
      14,
      18
    );

    doc.setFontSize(13);
    doc.setFont(undefined, "normal");

    doc.text(
      "Stock Transaction History",
      14,
      28
    );

    const rows = [];

    // STOCK ENTRIES
    filtered.forEach((item) => {
      rows.push([
        item.entry_date || "",
        item.stock_type || "",
        item.stock_name || "",
        item.quantity ?? "",
        formatNumber(item.total_kg),
        item.unit || "KG",
        item.rate != null
          ? `Rs. ${formatNumber(item.rate)}`
          : "",
        item.total_rate != null
          ? `Rs. ${formatNumber(
              item.total_rate
            )}`
          : "",
        item.plant_name || "Plant",
        item.remarks || "",
      ]);
    });

    // DISPATCH
    filteredDispatches.forEach(
      (item) => {
        rows.push([
          item.dispatch_date || "",
          "DISPATCH",
          item.stock_name || "",
          item.quantity ?? "",
          formatNumber(item.total_kg),
          item.unit || "KG",
          "",
          "",
          item.plant_name || "Plant",
          item.remarks || "",
        ]);
      }
    );

    // SORT DATE DESCENDING
    rows.sort((a, b) =>
      String(b[0]).localeCompare(
        String(a[0])
      )
    );

    autoTable(doc, {
      startY: 35,

      head: [
        [
          "Date",
          "Type",
          "Stock",
          "Qty",
          "Total KG",
          "Unit",
          "Rate",
          "Amount",
          "Plant",
          "Remarks",
        ],
      ],

      body: rows,

      styles: {
        fontSize: 8,
      },

      headStyles: {
        fontStyle: "bold",
      },

      margin: {
        left: 10,
        right: 10,
      },
    });

    let finalY =
      doc.lastAutoTable.finalY + 10;

    doc.setFontSize(10);

    doc.text(
      `Stock Added: ${formatNumber(
        filtered.reduce(
          (sum, item) =>
            sum +
            Number(item.total_kg || 0),
          0
        )
      )} KG`,
      14,
      finalY
    );

    finalY += 7;

    doc.text(
      `Plant Dispatch: ${formatNumber(
        filteredDispatches.reduce(
          (sum, item) =>
            sum +
            Number(item.total_kg || 0),
          0
        )
      )} KG`,
      14,
      finalY
    );

    finalY += 7;

    doc.text(
      `Total Amount: Rs. ${formatNumber(
        totalAmount
      )}`,
      14,
      finalY
    );

    doc.save(
      "MIDC-Stock-History-Report.pdf"
    );
  };

  // =========================================================
  // PROCESS PDF
  // =========================================================

  const generateProcessPDF = () => {
    const doc = new jsPDF(
      "landscape"
    );

    doc.setFontSize(18);
    doc.setFont(undefined, "bold");

    doc.text(
      "Hariom Industries Pvt. Ltd",
      14,
      18
    );

    doc.setFontSize(13);
    doc.setFont(undefined, "normal");

    doc.text(
      "Manufacturing & Cutting Report",
      14,
      28
    );

    autoTable(doc, {
      startY: 35,

      head: [
        [
          "Date",
          "Process",
          "Input Material / Product",
          "Input Qty",
          "Output Product",
          "Output Qty",
          "Wastage",
          "Unit",
          "Plant",
          "Remarks",
        ],
      ],

      body:
        filteredProcessHistory.map(
          (item) => [
            item.production_date || "",
            item.process_stage || "",
            item.input_stock || "",
            formatNumber(
              item.input_quantity
            ),
            item.product_name || "",
            formatNumber(
              item.output_quantity
            ),
            formatNumber(
              item.wastage_quantity
            ),
            item.unit || "KG",
            item.plant_name || "Plant",
            item.remarks || "",
          ]
        ),

      styles: {
        fontSize: 8,
      },

      headStyles: {
        fontStyle: "bold",
      },

      margin: {
        left: 10,
        right: 10,
      },
    });

    const totalInput =
      filteredProcessHistory.reduce(
        (sum, item) =>
          sum +
          Number(
            item.input_quantity || 0
          ),
        0
      );

    const totalOutput =
      filteredProcessHistory.reduce(
        (sum, item) =>
          sum +
          Number(
            item.output_quantity || 0
          ),
        0
      );

    const processWastage =
      filteredProcessHistory.reduce(
        (sum, item) =>
          sum +
          Number(
            item.wastage_quantity || 0
          ),
        0
      );

    const finalY =
      doc.lastAutoTable.finalY + 10;

    doc.setFontSize(10);

    doc.text(
      `Total Input: ${formatNumber(
        totalInput
      )} KG`,
      14,
      finalY
    );

    doc.text(
      `Total Output: ${formatNumber(
        totalOutput
      )} KG`,
      80,
      finalY
    );

    doc.text(
      `Total Wastage: ${formatNumber(
        processWastage
      )} KG`,
      150,
      finalY
    );

    doc.save(
      "MIDC-Manufacturing-Cutting-Report.pdf"
    );
  };

  // =========================================================
  // WASTAGE PDF
  // =========================================================

  const generateWastagePDF = () => {
    const doc = new jsPDF(
      "landscape"
    );

    doc.setFontSize(18);
    doc.setFont(undefined, "bold");

    doc.text(
      "Hariom Industries Pvt. Ltd",
      14,
      18
    );

    doc.setFontSize(13);
    doc.setFont(undefined, "normal");

    doc.text(
      "Wastage Report",
      14,
      28
    );

    autoTable(doc, {
      startY: 35,

      head: [
        [
          "Date",
          "Process",
          "Input Material / Product",
          "Output Product",
          "Wastage",
          "Unit",
          "Plant",
        ],
      ],

      body: filteredWastage.map(
        (item) => {
          const history =
            processHistory.find(
              (process) =>
                process.consumption_id ===
                item.consumption_id
            );

          return [
            item.wastage_date || "",
            item.process_stage || "",
            history?.input_stock || "—",
            history?.product_name || "—",
            formatNumber(item.quantity),
            item.unit || "KG",
            item.plant_name || "Plant",
          ];
        }
      ),

      styles: {
        fontSize: 9,
      },

      headStyles: {
        fontStyle: "bold",
      },
    });

    const manufacturingWastage =
      filteredWastage
        .filter(
          (item) =>
            item.process_stage ===
            "Manufacturing"
        )
        .reduce(
          (sum, item) =>
            sum +
            Number(item.quantity || 0),
          0
        );

    const cuttingWastage =
      filteredWastage
        .filter(
          (item) =>
            item.process_stage ===
            "Cutting"
        )
        .reduce(
          (sum, item) =>
            sum +
            Number(item.quantity || 0),
          0
        );

    const finalY =
      doc.lastAutoTable.finalY + 10;

    doc.setFontSize(10);

    doc.text(
      `Total Wastage: ${formatNumber(
        totalWastage
      )} KG`,
      14,
      finalY
    );

    doc.text(
      `Manufacturing Wastage: ${formatNumber(
        manufacturingWastage
      )} KG`,
      85,
      finalY
    );

    doc.text(
      `Cutting Wastage: ${formatNumber(
        cuttingWastage
      )} KG`,
      180,
      finalY
    );

    doc.save(
      "MIDC-Wastage-Report.pdf"
    );
  };

  // =========================================================
  // COMPLETE REPORT
  // =========================================================

  const generateCompletePDF = () => {
    const doc = new jsPDF("landscape");

    doc.setFontSize(20);
    doc.setFont(undefined, "bold");
    doc.text("Hariom Industries Pvt. Ltd", 14, 18);

    doc.setFontSize(14);
    doc.setFont(undefined, "normal");
    doc.text(
      "Complete Stock, Production & Financial Report",
      14,
      28
    );

    doc.setFontSize(9);
    doc.text(
      `Generated: ${new Date().toLocaleString("en-IN")}`,
      14,
      35
    );

    if (fromDate || toDate) {
      doc.text(
        `Report Period: ${fromDate || "Beginning"} to ${toDate || "Present"}`,
        14,
        41
      );
    }

    // =======================================================
    // 1. CURRENT STOCK
    // =======================================================

    let y = fromDate || toDate ? 50 : 45;

    y = addSectionTitle(
      doc,
      "1. Current Raw Material Stock",
      y
    );

    const ll = Number(currentStock.LL || 0);
    const ld = Number(currentStock.LD || 0);
    const pp = Number(currentStock.PP || 0);
    const rawTotal = ll + ld + pp;

    autoTable(doc, {
      startY: y,
      head: [["LL", "LD", "PP", "Total Raw Material"]],
      body: [[
        `${formatNumber(ll)} KG`,
        `${formatNumber(ld)} KG`,
        `${formatNumber(pp)} KG`,
        `${formatNumber(rawTotal)} KG`,
      ]],
      styles: { fontSize: 10 },
      headStyles: { fontStyle: "bold" },
    });

    // =======================================================
    // 2. STOCK TRANSACTIONS
    // =======================================================

    y = doc.lastAutoTable.finalY + 12;

    y = addSectionTitle(
      doc,
      "2. Stock Transactions",
      y
    );

    const transactionRows = [];

    filtered.forEach((item) => {
      transactionRows.push([
        item.entry_date || "",
        item.stock_type || "",
        item.stock_name || "",
        formatNumber(item.total_kg),
        item.unit || "KG",
        item.rate != null ? `Rs. ${formatNumber(item.rate)}` : "",
        item.total_rate != null ? `Rs. ${formatNumber(item.total_rate)}` : "",
        item.plant_name || "Plant",
      ]);
    });

    filteredDispatches.forEach((item) => {
      transactionRows.push([
        item.dispatch_date || "",
        "DISPATCH",
        item.stock_name || "",
        formatNumber(item.total_kg),
        item.unit || "KG",
        "",
        "",
        item.plant_name || "Plant",
      ]);
    });

    transactionRows.sort((a, b) =>
      String(b[0]).localeCompare(String(a[0]))
    );

    autoTable(doc, {
      startY: y,
      head: [["Date", "Type", "Stock", "Quantity", "Unit", "Rate", "Amount", "Plant"]],
      body: transactionRows,
      styles: { fontSize: 8 },
      headStyles: { fontStyle: "bold" },
    });

    // =======================================================
    // 3. MANUFACTURING + CUTTING
    // =======================================================

    doc.addPage();
    y = 20;

    y = addSectionTitle(doc, "3. Manufacturing & Cutting", y);

    autoTable(doc, {
      startY: y,
      head: [[
        "Date",
        "Process",
        "Input",
        "Input Qty",
        "Output",
        "Output Qty",
        "Wastage",
        "Unit",
        "Plant",
      ]],
      body: filteredProcessHistory.map((item) => [
        item.production_date || "",
        item.process_stage || "",
        item.input_stock || "",
        formatNumber(item.input_quantity),
        item.product_name || "",
        formatNumber(item.output_quantity),
        formatNumber(item.wastage_quantity),
        item.unit || "KG",
        item.plant_name || "Plant",
      ]),
      styles: { fontSize: 8 },
      headStyles: { fontStyle: "bold" },
    });

    // =======================================================
    // 4. WASTAGE
    // =======================================================

    doc.addPage();
    y = 20;

    y = addSectionTitle(doc, "4. Wastage Details", y);

    autoTable(doc, {
      startY: y,
      head: [["Date", "Process", "Input", "Output", "Wastage", "Unit", "Plant"]],
      body: filteredWastage.map((item) => {
        const history = processHistory.find(
          (process) =>
            process.consumption_id === item.consumption_id
        );

        return [
          item.wastage_date || "",
          item.process_stage || "",
          history?.input_stock || "—",
          history?.product_name || "—",
          formatNumber(item.quantity),
          item.unit || "KG",
          item.plant_name || "Plant",
        ];
      }),
      styles: { fontSize: 9 },
      headStyles: { fontStyle: "bold" },
    });

    // =======================================================
    // 5. FINISHED PRODUCT STOCK
    // =======================================================

    doc.addPage();
    y = 20;

    y = addSectionTitle(doc, "5. Finished Product Stock", y);

    autoTable(doc, {
      startY: y,
      head: [["Product", "Available Quantity", "Unit", "Last Updated"]],
      body: productStock.map((item) => [
        item.product_name || "",
        formatNumber(item.quantity),
        item.unit || "KG",
        item.updated_at
          ? new Date(item.updated_at).toLocaleString("en-IN")
          : "",
      ]),
      styles: { fontSize: 9 },
      headStyles: { fontStyle: "bold" },
    });

    // =======================================================
    // 6. SALES
    // =======================================================

    doc.addPage();
    y = 20;

    y = addSectionTitle(doc, "6. Sales & Income", y);

    autoTable(doc, {
      startY: y,
      head: [[
        "Date",
        "Product",
        "Quantity",
        "Rate",
        "Total Amount",
        "Customer",
        "Remarks",
      ]],
      body: filteredSales.map((item) => [
        item.sale_date || "",
        item.product_name || "",
        `${formatNumber(item.quantity)} KG`,
        item.selling_rate != null
          ? `Rs. ${formatNumber(item.selling_rate)}`
          : "",
        item.total_amount != null
          ? `Rs. ${formatNumber(item.total_amount)}`
          : "",
        item.customer_name || "-",
        item.remarks || "-",
      ]),
      styles: { fontSize: 8 },
      headStyles: { fontStyle: "bold" },
    });

    y = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.setFont(undefined, "bold");
    doc.text(
      `Gross Income: Rs. ${formatNumber(grossIncome)}`,
      14,
      y
    );
    doc.setFont(undefined, "normal");

    // =======================================================
    // 7. OTHER EXPENSES
    // =======================================================

    doc.addPage();
    y = 20;

    y = addSectionTitle(doc, "7. Other Expenses", y);

    autoTable(doc, {
      startY: y,
      head: [["Date", "Expense", "Category", "Amount", "Remarks"]],
      body: filteredExpenses.map((item) => [
        item.expense_date || "",
        item.expense_name || "",
        item.category || "-",
        item.amount != null
          ? `Rs. ${formatNumber(item.amount)}`
          : "",
        item.remarks || "-",
      ]),
      styles: { fontSize: 9 },
      headStyles: { fontStyle: "bold" },
    });

    y = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.setFont(undefined, "bold");
    doc.text(
      `Total Expenses: Rs. ${formatNumber(totalExpenses)}`,
      14,
      y
    );
    doc.setFont(undefined, "normal");

    // =======================================================
    // 8. FINAL SUMMARY
    // =======================================================

    doc.addPage();
    y = 20;

    y = addSectionTitle(doc, "8. Final Report Summary", y);

    const manufacturingWastage =
      filteredWastage
        .filter((item) => item.process_stage === "Manufacturing")
        .reduce(
          (sum, item) => sum + Number(item.quantity || 0),
          0
        );

    const cuttingWastage =
      filteredWastage
        .filter((item) => item.process_stage === "Cutting")
        .reduce(
          (sum, item) => sum + Number(item.quantity || 0),
          0
        );

    const stockAdded = filtered.reduce(
      (sum, item) => sum + Number(item.total_kg || 0),
      0
    );

    const plantDispatch = filteredDispatches.reduce(
      (sum, item) => sum + Number(item.total_kg || 0),
      0
    );

    autoTable(doc, {
      startY: y,
      head: [["Particular", "Value"]],
      body: [
        ["Current Raw Material Stock", `${formatNumber(rawTotal)} KG`],
        ["Stock Added", `${formatNumber(stockAdded)} KG`],
        ["Plant Dispatch", `${formatNumber(plantDispatch)} KG`],
        ["Stock Transactions", `${filtered.length} Entries`],
        ["Manufacturing / Cutting Records", `${filteredProcessHistory.length}`],
        ["Manufacturing Wastage", `${formatNumber(manufacturingWastage)} KG`],
        ["Cutting Wastage", `${formatNumber(cuttingWastage)} KG`],
        ["Total Wastage", `${formatNumber(totalWastage)} KG`],
        ["Finished Products", `${productStock.length}`],
        ["Sales Records", `${filteredSales.length}`],
        ["Gross Income", `Rs. ${formatNumber(grossIncome)}`],
        ["Expense Records", `${filteredExpenses.length}`],
        ["Total Expenses", `Rs. ${formatNumber(totalExpenses)}`],
        ["Net Profit", `Rs. ${formatNumber(netProfit)}`],
      ],
      styles: { fontSize: 9 },
      headStyles: { fontStyle: "bold" },
    });

    doc.save("MIDC-COMPLETE-STOCK-REPORT.pdf");
  };

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="app">

      <Header
        title="Stock Report"
        subtitle="Complete stock, production and wastage reports"
      />

      <main className="dashboard">

        {/* CURRENT STOCK */}

        <div className="stock-summary">

          <div className="summary-card">
            <span>LL Current Stock</span>

            <strong>
              {formatNumber(
                currentStock.LL
              )}{" "}
              KG
            </strong>
          </div>

          <div className="summary-card">
            <span>LD Current Stock</span>

            <strong>
              {formatNumber(
                currentStock.LD
              )}{" "}
              KG
            </strong>
          </div>

          <div className="summary-card">
            <span>PP Current Stock</span>

            <strong>
              {formatNumber(
                currentStock.PP
              )}{" "}
              KG
            </strong>
          </div>

        </div>

        {/* FILTERS */}

        <div className="form-card">

          <h2>Report Filters</h2>

          <div className="form-grid">

            <div className="field">
              <label>Stock</label>

              <select
                value={stockFilter}
                onChange={(e) =>
                  setStockFilter(
                    e.target.value
                  )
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
                  setTypeFilter(
                    e.target.value
                  )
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
                  setFromDate(
                    e.target.value
                  )
                }
              />
            </div>

            <div className="field">
              <label>To Date</label>

              <input
                type="date"
                value={toDate}
                onChange={(e) =>
                  setToDate(
                    e.target.value
                  )
                }
              />
            </div>

          </div>
        </div>

        {/* DOWNLOAD BUTTONS */}

        <div className="form-card">

          <h2>Download Reports</h2>

          <div className="pdf-buttons">

            <button
              className="save-button"
              onClick={
                generateCurrentPDF
              }
            >
              📄 Current Stock
            </button>

            <button
              className="save-button"
              onClick={
                generateHistoryPDF
              }
            >
              📄 Stock History
            </button>

            <button
              className="save-button"
              onClick={
                generateProcessPDF
              }
            >
              ⚙️ Manufacturing & Cutting
            </button>

            <button
              className="save-button"
              onClick={
                generateWastagePDF
              }
            >
              ♻️ Wastage Report
            </button>

            <button
              className="save-button"
              onClick={
                generateCompletePDF
              }
            >
              📊 Complete Report
            </button>

          </div>
        </div>

        {/* SUMMARY */}

        <div className="form-card">

          <div className="table-header">

            <div>
              <h2>Stock Entries</h2>

              <p>
                {filtered.length} stock records
                {" | "}
                {filteredProcessHistory.length}{" "}
                production records
                {" | "}
                {filteredWastage.length}{" "}
                wastage records
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={loadEntries}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "Refresh"}
            </button>

          </div>

          <div className="calculation-box">

            <div>
              <span>Total Stock</span>

              <strong>
                {formatNumber(
                  totalKg
                )}{" "}
                KG
              </strong>
            </div>

            <div>
              <span>Total Amount</span>

              <strong>
                Rs.{" "}
                {formatNumber(
                  totalAmount
                )}
              </strong>
            </div>

            <div>
              <span>Total Wastage</span>

              <strong>
                {formatNumber(
                  totalWastage
                )}{" "}
                KG
              </strong>
            </div>

            {/* FINANCIAL SUMMARY */}

<div className="summary-card">
  <span>Gross Income</span>

  <strong>
    Rs.{" "}
    {grossIncome.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}
  </strong>
</div>

<div className="summary-card">
  <span>Other Expenses</span>

  <strong>
    Rs.{" "}
    {totalExpenses.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}
  </strong>
</div>

<div className="summary-card">
  <span>Net Profit</span>

  <strong>
    Rs.{" "}
    {netProfit.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}
  </strong>
</div>

          </div>

        </div>

      </main>
    </div>
  );
}

export default StockReport;
