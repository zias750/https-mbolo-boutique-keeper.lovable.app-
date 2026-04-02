import { Loader2, X } from "lucide-react";
import type { PaymentResponse } from "@/types/payment";
import { PaymentProvider } from "@/types/payment";
import { PaymentStatusBadge } from "./PaymentStatusBadge";

interface ActivePaymentTrackerProps {
  payment: PaymentResponse;
  onDismiss: () => void;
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

export function ActivePaymentTracker({
  payment,
  onDismiss,
}: ActivePaymentTrackerProps) {
  const providerName =
    payment.provider === PaymentProvider.AIRTEL_MONEY
      ? "Airtel Money"
      : "Moov Money";

  return (
    <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-4 animate-pulse-slow">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 rounded-lg">
            <Loader2 className="h-5 w-5 text-amber-600 animate-spin" />
          </div>
          <div>
            <p className="text-sm font-semibold text-amber-900">
              Paiement en cours...
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              {providerName} - {payment.phoneNumber}
            </p>
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="p-1 hover:bg-amber-100 rounded-lg transition-colors"
        >
          <X className="h-4 w-4 text-amber-600" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-lg font-bold text-amber-900">
          {formatAmount(payment.amount, payment.currency)}
        </span>
        <PaymentStatusBadge status={payment.status} />
      </div>

      <p className="text-xs text-amber-600 mt-2">
        Le client recevra une notification sur son telephone. Ref: {payment.reference}
      </p>
    </div>
  );
}
