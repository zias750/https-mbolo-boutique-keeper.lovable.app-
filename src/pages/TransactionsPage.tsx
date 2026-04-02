import { useState } from "react";
import { Search, Filter, RefreshCw } from "lucide-react";
import type { Transaction } from "@/types/payment";
import { TransactionStatus, PaymentProvider } from "@/types/payment";
import { TransactionList } from "@/components/payments/TransactionList";
import { TransactionDetail } from "@/components/payments/TransactionDetail";

interface TransactionsPageProps {
  transactions: Transaction[];
  onRefresh: () => void;
}

export function TransactionsPage({ transactions, onRefresh }: TransactionsPageProps) {
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | "all">("all");
  const [providerFilter, setProviderFilter] = useState<PaymentProvider | "all">("all");

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      !searchQuery ||
      tx.phoneNumber.includes(searchQuery) ||
      tx.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.description || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || tx.status === statusFilter;
    const matchesProvider = providerFilter === "all" || tx.provider === providerFilter;

    return matchesSearch && matchesStatus && matchesProvider;
  });

  if (selectedTx) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <TransactionDetail
          transaction={selectedTx}
          onBack={() => setSelectedTx(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Historique</h2>
          <p className="text-sm text-gray-500 mt-1">
            {transactions.length} transaction{transactions.length !== 1 ? "s" : ""} au total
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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par telephone, reference..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm"
          />
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TransactionStatus | "all")}
              className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm bg-white appearance-none cursor-pointer"
            >
              <option value="all">Tous les statuts</option>
              <option value={TransactionStatus.SUCCESS}>Reussi</option>
              <option value={TransactionStatus.FAILED}>Echoue</option>
              <option value={TransactionStatus.PENDING}>En attente</option>
              <option value={TransactionStatus.PROCESSING}>En cours</option>
            </select>
          </div>
          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value as PaymentProvider | "all")}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm bg-white cursor-pointer"
          >
            <option value="all">Tous les fournisseurs</option>
            <option value={PaymentProvider.AIRTEL_MONEY}>Airtel Money</option>
            <option value={PaymentProvider.MOOV_MONEY}>Moov Money</option>
          </select>
        </div>
      </div>

      {/* Transactions list */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <TransactionList transactions={filtered} onSelect={setSelectedTx} />
      </div>
    </div>
  );
}
