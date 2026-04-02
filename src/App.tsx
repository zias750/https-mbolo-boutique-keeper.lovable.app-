import { useState } from "react";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import Sales from "./components/Sales";
import Products from "./components/Products";
import Credits from "./components/Credits";
import Settings from "./components/Settings";
import { useProducts, useCredits, useShopInfo } from "./hooks/useStore";
import type { TabName } from "./types";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState<TabName>("dashboard");
  const { products, addProduct, deleteProduct, decrementStock } = useProducts();
  const { credits, addCredit, deleteCredit, updateCreditAmount } = useCredits();
  const { shopInfo, saveShopInfo } = useShopInfo();

  const renderTab = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard
            products={products}
            credits={credits}
            onTabChange={setActiveTab}
          />
        );
      case "sales":
        return (
          <Sales
            products={products}
            shopInfo={shopInfo}
            onDecrementStock={decrementStock}
            onAddCredit={addCredit}
          />
        );
      case "products":
        return (
          <Products
            products={products}
            onAddProduct={addProduct}
            onDeleteProduct={deleteProduct}
          />
        );
      case "credits":
        return (
          <Credits
            credits={credits}
            onUpdateAmount={updateCreditAmount}
            onDeleteCredit={deleteCredit}
          />
        );
      case "settings":
        return <Settings shopInfo={shopInfo} onSave={saveShopInfo} />;
      default:
        return (
          <Dashboard
            products={products}
            credits={credits}
            onTabChange={setActiveTab}
          />
        );
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderTab()}
    </Layout>
  );
}

export default App;
