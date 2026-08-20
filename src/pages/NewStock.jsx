import Header from "../components/Header";
import StockForm from "../components/StockForm";

function NewStock() {
  return (
    <div className="app">
      <Header
        title="New Stock"
        subtitle="Add newly received stock"
      />

      <main className="dashboard">
        <StockForm stockType="NEW" />
      </main>
    </div>
  );
}
 
export default NewStock;