import { ArrowUpRight, Phone } from "lucide-react";
import type { Transaction } from "@/types/payment";
import { PaymentProvider } from "@/types/payment";
import { PaymentStatusBadge } from "./PaymentStatusBadge";

interface TransactionListProps {
  transactions: Transaction[];
  onSelect?: (transaction: Transaction) => void;
}

function formatAmount(amount: number, currency: string): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ` ${currency}`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getProviderBadge(provider: PaymentProvider) {
  if (provider === PaymentProvider.AIRTEL_MONEY) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-200">
        Airtel
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
      Moov
    </span>
  );
}

export function TransactionList({ transactions, onSelect }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="p-3 bg-gray-100 rounded-full w-fit mx-auto mb-3">
          <ArrowUpRight className="h-6 w-6 text-gray-400" />
        </div>
        <p className="text-gray-500 font-medium">Aucune transaction</p>
        <p className="text-gray-400 text-sm mt-1">
          Les paiements apparaitront ici
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100">
      {transactions.map((tx) => (
        <button
          key={tx.id}
          onClick={() => onSelect?.(tx)}
          className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors text-left"
        >
          <div className="p-2 bg-gray-100 rounded-lg shrink-0">
            <Phone className="h-4 w-4 text-gray-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-sm font-medium text-gray-900 truncate">
                {tx.phoneNumber}
              </span>
              {getProviderBadge(tx.provider)}
            </div>
            <p className="text-xs text-gray-500 truncate">
              {tx.description || tx.reference}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-semibold text-gray-900">
              {formatAmount(tx.amount, tx.currency)}
            </p>
            <div className="flex items-center gap-2 justify-end mt-1">
              <PaymentStatusBadge status={tx.status} />
            </div>
            <p className="text-xs text-gray-400 mt-1">{formatDate(tx.createdAt)}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
