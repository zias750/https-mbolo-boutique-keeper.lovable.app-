import { TrendingUp, CheckCircle, XCircle, Clock, Wallet } from "lucide-react";
import type { PaymentStats } from "@/types/payment";

interface StatsCardsProps {
  stats: PaymentStats;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      label: "Total transactions",
      value: stats.totalTransactions.toString(),
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Reussies",
      value: stats.successfulTransactions.toString(),
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Echouees",
      value: stats.failedTransactions.toString(),
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "En attente",
      value: stats.pendingTransactions.toString(),
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Stat cards grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`p-1.5 rounded-lg ${card.bg}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Revenue cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="h-4 w-4 opacity-80" />
            <span className="text-sm font-medium opacity-80">Revenus XAF</span>
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(stats.totalAmountXAF)} <span className="text-base font-normal opacity-80">FCFA</span>
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="h-4 w-4 opacity-80" />
            <span className="text-sm font-medium opacity-80">Revenus XOF</span>
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(stats.totalAmountXOF)} <span className="text-base font-normal opacity-80">FCFA</span>
          </p>
        </div>
      </div>

      {/* Success rate */}
      {stats.totalTransactions > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">
              Taux de succes
            </span>
            <span className="text-sm font-bold text-emerald-600">
              {stats.successRate.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(stats.successRate, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
