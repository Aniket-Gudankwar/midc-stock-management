import Header from "../components/Header";
import StockForm from "../components/StockForm";

function OldStock() {
  return (
    <div className="app">
      <Header
        title="Old Stock"
        subtitle="Enter existing stock"
      />

      <main className="dashboard">
        <StockForm stockType="OLD" />
      </main>
    </div>
  );
}

export default OldStock;