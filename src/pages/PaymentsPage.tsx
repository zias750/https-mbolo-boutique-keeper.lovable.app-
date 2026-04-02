import type { PaymentResponse } from "@/types/payment";
import { PaymentForm } from "@/components/payments/PaymentForm";
import { ActivePaymentTracker } from "@/components/payments/ActivePaymentTracker";
import { Currency, PaymentProvider } from "@/types/payment";

interface PaymentsPageProps {
  onSubmit: (
    amount: number,
    currency: Currency,
    phoneNumber: string,
    provider: PaymentProvider,
    description?: string
  ) => Promise<PaymentResponse | null>;
  isLoading: boolean;
  activePayment: PaymentResponse | null;
  onDismissActive: () => void;
  error: string | null;
}

export function PaymentsPage({
  onSubmit,
  isLoading,
  activePayment,
  onDismissActive,
  error,
}: PaymentsPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Paiements</h2>
        <p className="text-sm text-gray-500 mt-1">
          Acceptez les paiements Airtel Money et Moov Money
        </p>
      </div>

      {activePayment && (
        <ActivePaymentTracker
          payment={activePayment}
          onDismiss={onDismissActive}
        />
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-700 font-medium">Erreur</p>
          <p className="text-sm text-red-600 mt-1">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <PaymentForm onSubmit={onSubmit} isLoading={isLoading} />
      </div>

      {/* Provider info cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-red-50 rounded-lg">
              <span className="text-red-600 font-bold text-sm">AM</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Airtel Money</h4>
              <p className="text-xs text-gray-500">Airtel Africa</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Paiement USSD push vers le telephone du client. Disponible au Gabon,
            Congo, Tchad, Niger et plus.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {["Gabon", "Congo", "Tchad", "Niger"].map((c) => (
              <span
                key={c}
                className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <span className="text-blue-600 font-bold text-sm">MM</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Moov Money</h4>
              <p className="text-xs text-gray-500">Moov Africa</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Paiement mobile via Moov Africa. Disponible au Gabon, Burkina Faso,
            Togo, Benin et plus.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {["Gabon", "Burkina Faso", "Togo", "Benin"].map((c) => (
              <span
                key={c}
                className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
