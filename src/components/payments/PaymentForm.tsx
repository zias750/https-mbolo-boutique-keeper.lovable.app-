import { useState, useEffect } from "react";
import { Smartphone, Send, Loader2 } from "lucide-react";
import { PaymentProvider, Currency } from "@/types/payment";
import { detectProvider, getProviderDisplayName } from "@/services/payment-service";

interface PaymentFormProps {
  onSubmit: (
    amount: number,
    currency: Currency,
    phoneNumber: string,
    provider: PaymentProvider,
    description?: string
  ) => Promise<unknown>;
  isLoading: boolean;
}

export function PaymentForm({ onSubmit, isLoading }: PaymentFormProps) {
  const [amount, setAmount] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [currency, setCurrency] = useState<Currency>(Currency.XAF);
  const [provider, setProvider] = useState<PaymentProvider>(PaymentProvider.AIRTEL_MONEY);
  const [description, setDescription] = useState("");
  const [detectedProvider, setDetectedProvider] = useState<PaymentProvider | null>(null);

  useEffect(() => {
    if (phoneNumber.length >= 6) {
      const detected = detectProvider(phoneNumber);
      setDetectedProvider(detected);
      if (detected) {
        setProvider(detected);
      }
    } else {
      setDetectedProvider(null);
    }
  }, [phoneNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) return;
    if (!phoneNumber.trim()) return;

    await onSubmit(numericAmount, currency, phoneNumber, provider, description || undefined);
    setAmount("");
    setPhoneNumber("");
    setDescription("");
  };

  const isValid = parseFloat(amount) > 0 && phoneNumber.trim().length >= 8;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-emerald-100 rounded-xl">
          <Smartphone className="h-6 w-6 text-emerald-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Nouveau paiement</h3>
          <p className="text-sm text-gray-500">Initier un paiement mobile money</p>
        </div>
      </div>

      {/* Amount and Currency */}
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Montant
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            min="1"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg font-medium transition-colors"
            required
          />
        </div>
        <div className="w-28">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Devise
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg font-medium transition-colors bg-white"
          >
            <option value={Currency.XAF}>XAF</option>
            <option value={Currency.XOF}>XOF</option>
          </select>
        </div>
      </div>

      {/* Phone Number */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Numero de telephone
        </label>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="+241 74 XX XX XX"
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          required
        />
        {detectedProvider && (
          <p className="mt-1.5 text-xs text-emerald-600 font-medium">
            Detecte : {getProviderDisplayName(detectedProvider)}
          </p>
        )}
      </div>

      {/* Provider */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Fournisseur de paiement
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setProvider(PaymentProvider.AIRTEL_MONEY)}
            className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
              provider === PaymentProvider.AIRTEL_MONEY
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            }`}
          >
            <div className="font-bold text-base">Airtel Money</div>
            <div className="text-xs opacity-75 mt-0.5">Airtel Africa</div>
          </button>
          <button
            type="button"
            onClick={() => setProvider(PaymentProvider.MOOV_MONEY)}
            className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
              provider === PaymentProvider.MOOV_MONEY
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            }`}
          >
            <div className="font-bold text-base">Moov Money</div>
            <div className="text-xs opacity-75 mt-0.5">Moov Africa</div>
          </button>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Description <span className="text-gray-400">(optionnel)</span>
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex: Achat de produits"
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!isValid || isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Traitement en cours...
          </>
        ) : (
          <>
            <Send className="h-5 w-5" />
            Envoyer le paiement
          </>
        )}
      </button>
    </form>
  );
}
