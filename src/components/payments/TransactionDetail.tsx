import { ArrowLeft, Phone, Hash, Calendar, FileText, AlertCircle } from "lucide-react";
import type { Transaction } from "@/types/payment";
import { PaymentProvider } from "@/types/payment";
import { PaymentStatusBadge } from "./PaymentStatusBadge";

interface TransactionDetailProps {
  transaction: Transaction;
  onBack: () => void;
}

function formatAmount(amount: number, currency: string): string {
  return (
    new Intl.NumberFormat("fr-FR", {
      style: "decimal",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount) + ` ${currency}`
  );
}

function formatDateTime(dateStr: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(dateStr));
}

export function TransactionDetail({ transaction, onBack }: TransactionDetailProps) {
  const providerName =
    transaction.provider === PaymentProvider.AIRTEL_MONEY
      ? "Airtel Money"
      : "Moov Money";

  const providerColor =
    transaction.provider === PaymentProvider.AIRTEL_MONEY
      ? "text-red-600 bg-red-50"
      : "text-blue-600 bg-blue-50";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </button>
        <h3 className="text-lg font-semibold text-gray-900">
          Detail de la transaction
        </h3>
      </div>

      {/* Amount */}
      <div className="text-center py-4">
        <p className="text-3xl font-bold text-gray-900">
          {formatAmount(transaction.amount, transaction.currency)}
        </p>
        <div className="mt-3">
          <PaymentStatusBadge status={transaction.status} size="md" />
        </div>
      </div>

      {/* Details */}
      <div className="bg-gray-50 rounded-xl p-4 space-y-4">
        <DetailRow
          icon={<Phone className="h-4 w-4" />}
          label="Telephone"
          value={transaction.phoneNumber}
        />
        <DetailRow
          icon={<Hash className="h-4 w-4" />}
          label="Reference"
          value={transaction.reference}
        />
        <DetailRow
          icon={
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${providerColor}`}
            >
              {providerName.charAt(0)}
            </span>
          }
          label="Fournisseur"
          value={providerName}
        />
        {transaction.description && (
          <DetailRow
            icon={<FileText className="h-4 w-4" />}
            label="Description"
            value={transaction.description}
          />
        )}
        <DetailRow
          icon={<Calendar className="h-4 w-4" />}
          label="Date de creation"
          value={formatDateTime(transaction.createdAt)}
        />
        <DetailRow
          icon={<Calendar className="h-4 w-4" />}
          label="Derniere mise a jour"
          value={formatDateTime(transaction.updatedAt)}
        />
        {transaction.callbackReceivedAt && (
          <DetailRow
            icon={<Calendar className="h-4 w-4" />}
            label="Callback recu"
            value={formatDateTime(transaction.callbackReceivedAt)}
          />
        )}
        {transaction.providerTransactionId && (
          <DetailRow
            icon={<Hash className="h-4 w-4" />}
            label="ID fournisseur"
            value={transaction.providerTransactionId}
          />
        )}
        {transaction.failureReason && (
          <DetailRow
            icon={<AlertCircle className="h-4 w-4 text-red-500" />}
            label="Raison de l'echec"
            value={transaction.failureReason}
            valueColor="text-red-600"
          />
        )}
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
  valueColor = "text-gray-900",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-gray-400 mt-0.5 shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-sm font-medium ${valueColor} break-all`}>{value}</p>
      </div>
    </div>
  );
}
