import { v4 as uuidv4 } from "uuid";
import type {
  MoovPaymentRequestBody,
  PaymentRequest,
  PaymentResponse,
  Transaction,
  TransactionStatus,
} from "@/types/payment";
import { PaymentProvider, Currency } from "@/types/payment";

const MOOV_CONFIG = {
  apiBaseUrl: import.meta.env.VITE_MOOV_API_URL || "https://api.moov-africa.com",
  apiKey: import.meta.env.VITE_MOOV_API_KEY || "",
  merchantId: import.meta.env.VITE_MOOV_MERCHANT_ID || "",
  environment: (import.meta.env.VITE_MOOV_ENV || "sandbox") as "sandbox" | "production",
};

/**
 * Map Moov Money status string to our TransactionStatus enum.
 */
function mapMoovStatus(status: string): TransactionStatus {
  const statusMap: Record<string, TransactionStatus> = {
    PENDING: "pending" as TransactionStatus,
    INITIATED: "initiated" as TransactionStatus,
    PROCESSING: "processing" as TransactionStatus,
    SUCCESSFUL: "success" as TransactionStatus,
    SUCCESS: "success" as TransactionStatus,
    FAILED: "failed" as TransactionStatus,
    CANCELLED: "cancelled" as TransactionStatus,
    EXPIRED: "timeout" as TransactionStatus,
  };
  return statusMap[status?.toUpperCase()] || ("pending" as TransactionStatus);
}

/**
 * Initiate a Moov Money payment (USSD push to customer phone).
 */
export async function initiateMoovPayment(request: PaymentRequest): Promise<PaymentResponse> {
  const transactionId = uuidv4();

  const body: MoovPaymentRequestBody = {
    amount: request.amount,
    currency: request.currency,
    customerPhone: request.phoneNumber,
    description: request.description || `Payment ${request.reference}`,
    transactionId,
    callbackUrl: request.callbackUrl || "",
    merchantId: request.merchantId || MOOV_CONFIG.merchantId,
  };

  const response = await fetch(`${MOOV_CONFIG.apiBaseUrl}/v1/merchant/payment/init`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${MOOV_CONFIG.apiKey}`,
      "X-Merchant-ID": MOOV_CONFIG.merchantId,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Moov payment initiation failed: ${response.status} - ${JSON.stringify(errorData)}`
    );
  }

  const data = await response.json();
  const now = new Date().toISOString();

  return {
    transactionId,
    provider: PaymentProvider.MOOV_MONEY,
    status: mapMoovStatus(data.status || "PENDING"),
    reference: request.reference,
    amount: request.amount,
    currency: request.currency,
    phoneNumber: request.phoneNumber,
    createdAt: now,
    updatedAt: now,
    providerTransactionId: data.providerTransactionId || data.transactionId,
    message: data.message || "Payment initiated",
  };
}

/**
 * Check the status of a Moov Money transaction.
 */
export async function checkMoovTransactionStatus(transactionId: string): Promise<Transaction> {
  const response = await fetch(
    `${MOOV_CONFIG.apiBaseUrl}/v1/merchant/payment/status/${transactionId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${MOOV_CONFIG.apiKey}`,
        "X-Merchant-ID": MOOV_CONFIG.merchantId,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Moov status check failed: ${response.status}`);
  }

  const data = await response.json();
  const now = new Date().toISOString();

  return {
    id: transactionId,
    provider: PaymentProvider.MOOV_MONEY,
    providerTransactionId: data.providerTransactionId,
    status: mapMoovStatus(data.status || ""),
    amount: parseFloat(data.amount || "0"),
    currency: (data.currency as Currency) || Currency.XAF,
    phoneNumber: data.customerPhone || "",
    reference: data.reference || transactionId,
    createdAt: data.createdAt || now,
    updatedAt: now,
    description: data.description,
    failureReason: data.failureReason,
  };
}
