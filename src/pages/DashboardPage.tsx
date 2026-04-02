import { RefreshCw } from "lucide-react";
import type { Transaction, PaymentStats } from "@/types/payment";
import { StatsCards } from "@/components/payments/StatsCards";
import { TransactionList } from "@/components/payments/TransactionList";

interface DashboardPageProps {
  stats: PaymentStats;
  transactions: Transaction[];
  onRefresh: () => void;
  onSelectTransaction: (transaction: Transaction) => void;
}

export function DashboardPage({
  stats,
  transactions,
  onRefresh,
  onSelectTransaction,
}: DashboardPageProps) {
  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tableau de bord</h2>
          <p className="text-sm text-gray-500 mt-1">
            Vue d'ensemble de vos paiements mobile money
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Actualiser
        </button>
      </div>

      <StatsCards stats={stats} />

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900">
            Transactions recentes
          </h3>
        </div>
        <TransactionList
          transactions={recentTransactions}
          onSelect={onSelectTransaction}
        />
      </div>
    </div>
  );
}
