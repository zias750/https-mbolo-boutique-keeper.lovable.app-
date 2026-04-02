import { useState } from "react";
import { Toaster } from "sonner";
import { Sidebar } from "@/components/layout/Sidebar";
import { DashboardPage } from "@/pages/DashboardPage";
import { PaymentsPage } from "@/pages/PaymentsPage";
import { TransactionsPage } from "@/pages/TransactionsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { usePayments } from "@/hooks/usePayments";
import type { Transaction } from "@/types/payment";
import "./App.css";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const {
    transactions,
    stats,
    isLoading,
    error,
    submitPayment,
    refreshTransactions,
    activePayment,
    clearActivePayment,
  } = usePayments();

  const handleSelectTransaction = (_tx: Transaction): void => {
    void _tx;
    setActivePage("transactions");
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Toaster position="top-right" richColors />
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6">
          {activePage === "dashboard" && (
            <DashboardPage
              stats={stats}
              transactions={transactions}
              onRefresh={refreshTransactions}
              onSelectTransaction={handleSelectTransaction}
            />
          )}
          {activePage === "payments" && (
            <PaymentsPage
              onSubmit={submitPayment}
              isLoading={isLoading}
              activePayment={activePayment}
              onDismissActive={clearActivePayment}
              error={error}
            />
          )}
          {activePage === "transactions" && (
            <TransactionsPage
              transactions={transactions}
              onRefresh={refreshTransactions}
            />
          )}
          {activePage === "settings" && <SettingsPage />}
        </div>
      </main>
    </div>
  );
}
