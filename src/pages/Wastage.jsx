import { useEffect, useState } from "react";
import Header from "../components/Header";
import { supabase } from "../supabase";

function Wastage() {
  const [wastage, setWastage] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWastage = async () => {
    setLoading(true);

    try {
      // Get wastage records
      const { data: wastageData, error: wastageError } =
        await supabase
          .from("production_wastage")
          .select(
            "id, consumption_id, quantity, unit, wastage_date, process_stage, created_at"
          )
          .order("wastage_date", {
            ascending: false,
          })
          .order("id", {
            ascending: false,
          });

      if (wastageError) {
        throw wastageError;
      }

      // Get manufacturing / cutting history
      const { data: historyData, error: historyError } =
        await supabase
          .from("manufacturing_outputs")
          .select(
            "consumption_id, input_stock, product_name, input_quantity, output_quantity, process_stage"
          );

      if (historyError) {
        throw historyError;
      }

      // Map consumption_id -> actual input material/product
      const historyMap = {};

      (historyData || []).forEach((item) => {
        historyMap[item.consumption_id] = item;
      });

      const formattedData = (wastageData || []).map(
        (item) => {
          const history =
            historyMap[item.consumption_id];

          return {
            ...item,

            // Actual source used in the process
            source:
              history?.input_stock ||
              "—",

            // Product produced in that process
            product:
              history?.product_name ||
              "—",
          };
        }
      );

      setWastage(formattedData);
    } catch (error) {
      console.error(
        "Wastage loading error:",
        error
      );

      alert(
        `Failed to load wastage: ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWastage();
  }, []);

  const totalWastage = wastage.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  const manufacturingWastage = wastage
    .filter(
      (item) =>
        item.process_stage === "Manufacturing"
    )
    .reduce(
      (total, item) =>
        total + Number(item.quantity || 0),
      0
    );

  const cuttingWastage = wastage
    .filter(
      (item) =>
        item.process_stage === "Cutting"
    )
    .reduce(
      (total, item) =>
        total + Number(item.quantity || 0),
      0
    );

  return (
    <div className="app">

      <Header
        title="Wastage"
        subtitle="Track manufacturing and cutting wastage"
      />

      <main className="dashboard">

        {loading ? (
          <div className="form-card">
            Loading wastage...
          </div>
        ) : (
          <>
            {/* SUMMARY */}
            <div className="stock-summary">

              <div className="summary-card">
                <span>Total Wastage</span>

                <strong>
                  {totalWastage.toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}{" "}
                  KG
                </strong>
              </div>

              <div className="summary-card">
                <span>Manufacturing Wastage</span>

                <strong>
                  {manufacturingWastage.toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}{" "}
                  KG
                </strong>
              </div>

              <div className="summary-card">
                <span>Cutting Wastage</span>

                <strong>
                  {cuttingWastage.toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}{" "}
                  KG
                </strong>
              </div>

            </div>

            {/* WASTAGE TABLE */}
            <div className="form-card">

              <div className="table-header">
                <div>
                  <h2>Wastage Records</h2>

                  <p className="subtitle">
                    Complete process-wise wastage history
                  </p>
                </div>
              </div>

              {wastage.length === 0 ? (
                <div className="empty-state">
                  No wastage records found.
                </div>
              ) : (
                <div className="table-container">

                  <table className="stock-table">

                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Process Stage</th>
                        <th>Input Material / Product</th>
                        <th>Output Product</th>
                        <th>Wastage</th>
                        <th>Unit</th>
                      </tr>
                    </thead>

                    <tbody>
                      {wastage.map((item) => (
                        <tr key={item.id}>

                          <td>
                            {item.wastage_date
                              ? new Date(
                                  `${item.wastage_date}T00:00:00`
                                ).toLocaleDateString(
                                  "en-IN"
                                )
                              : "—"}
                          </td>

                          <td>
                            <strong>
                              {item.process_stage ||
                                "—"}
                            </strong>
                          </td>

                          <td>
                            {item.source}
                          </td>

                          <td>
                            {item.product}
                          </td>

                          <td>
                            <strong>
                              {Number(
                                item.quantity || 0
                              ).toLocaleString(
                                undefined,
                                {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                }
                              )}
                            </strong>
                          </td>

                          <td>
                            {item.unit || "KG"}
                          </td>

                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>
              )}

              <button
                className="refresh-button"
                onClick={loadWastage}
              >
                Refresh Wastage
              </button>

            </div>
          </>
        )}

      </main>
    </div>
  );
}

export default Wastage;