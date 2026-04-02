import { v4 as uuidv4 } from "uuid";
import type {
  PaymentRequest,
  PaymentResponse,
  PaymentCallback,
  Transaction,
  PaymentStats,
  PhonePrefixMapping,
} from "@/types/payment";
import {
  PaymentProvider,
  TransactionStatus,
  Currency,
  CountryCode,
} from "@/types/payment";
import { initiateAirtelPayment, checkAirtelTransactionStatus } from "./airtel-money";
import { initiateMoovPayment, checkMoovTransactionStatus } from "./moov-money";

/** In-memory transaction store (replace with database in production) */
let transactions: Transaction[] = [];

/** Maximum number of status poll attempts */
const MAX_POLL_ATTEMPTS = 20;
const POLL_INTERVAL_MS = 3000;

/**
 * Phone prefix mappings for automatic provider detection.
 * Maps phone number prefixes to their respective mobile money providers.
 */
const PHONE_PREFIX_MAPPINGS: PhonePrefixMapping[] = [
  // Gabon - Airtel Money
  { prefix: "+24174", provider: PaymentProvider.AIRTEL_MONEY, country: CountryCode.GA, description: "Airtel Gabon" },
  { prefix: "+24177", provider: PaymentProvider.AIRTEL_MONEY, country: CountryCode.GA, description: "Airtel Gabon" },
  // Gabon - Moov Money
  { prefix: "+24162", provider: PaymentProvider.MOOV_MONEY, country: CountryCode.GA, description: "Moov Gabon" },
  { prefix: "+24166", provider: PaymentProvider.MOOV_MONEY, country: CountryCode.GA, description: "Moov Gabon" },
  // Congo - Airtel Money
  { prefix: "+24205", provider: PaymentProvider.AIRTEL_MONEY, country: CountryCode.CG, description: "Airtel Congo" },
  { prefix: "+24206", provider: PaymentProvider.AIRTEL_MONEY, country: CountryCode.CG, description: "Airtel Congo" },
  // Chad - Airtel Money
  { prefix: "+23566", provider: PaymentProvider.AIRTEL_MONEY, country: CountryCode.TD, description: "Airtel Chad" },
  // Burkina Faso - Moov Money
  { prefix: "+22670", provider: PaymentProvider.MOOV_MONEY, country: CountryCode.BF, description: "Moov Burkina" },
  { prefix: "+22671", provider: PaymentProvider.MOOV_MONEY, country: CountryCode.BF, description: "Moov Burkina" },
  // Niger - Airtel Money
  { prefix: "+22796", provider: PaymentProvider.AIRTEL_MONEY, country: CountryCode.NE, description: "Airtel Niger" },
  { prefix: "+22797", provider: PaymentProvider.AIRTEL_MONEY, country: CountryCode.NE, description: "Airtel Niger" },
  // Togo - Moov Money
  { prefix: "+22890", provider: PaymentProvider.MOOV_MONEY, country: CountryCode.TG, description: "Moov Togo" },
  { prefix: "+22891", provider: PaymentProvider.MOOV_MONEY, country: CountryCode.TG, description: "Moov Togo" },
];

/**
 * Detect provider from phone number prefix.
 */
export function detectProvider(phoneNumber: string): PaymentProvider | null {
  const cleaned = phoneNumber.replace(/[^0-9+]/g, "");
  for (const mapping of PHONE_PREFIX_MAPPINGS) {
    if (cleaned.startsWith(mapping.prefix)) {
      return mapping.provider;
    }
  }
  return null;
}

/**
 * Get provider display name.
 */
export function getProviderDisplayName(provider: PaymentProvider): string {
  switch (provider) {
    case PaymentProvider.AIRTEL_MONEY:
      return "Airtel Money";
    case PaymentProvider.MOOV_MONEY:
      return "Moov Money";
    default:
      return "Unknown";
  }
}

/**
 * Initiate a mobile money payment through the appropriate provider.
 */
export async function initiatePayment(
  amount: number,
  currency: Currency,
  phoneNumber: string,
  provider: PaymentProvider,
  description?: string
): Promise<PaymentResponse> {
  const reference = `MBOLO-${Date.now()}-${uuidv4().slice(0, 8)}`;
  const callbackUrl = import.meta.env.VITE_PAYMENT_CALLBACK_URL || "";

  const request: PaymentRequest = {
    amount,
    currency,
    phoneNumber,
    provider,
    reference,
    description: description || `Mbolo Commerce payment - ${reference}`,
    callbackUrl,
  };

  let response: PaymentResponse;

  switch (provider) {
    case PaymentProvider.AIRTEL_MONEY:
      response = await initiateAirtelPayment(request);
      break;
    case PaymentProvider.MOOV_MONEY:
      response = await initiateMoovPayment(request);
      break;
    default:
      throw new Error(`Unsupported payment provider: ${provider}`);
  }

  // Store the transaction locally
  const transaction: Transaction = {
    id: response.transactionId,
    provider: response.provider,
    providerTransactionId: response.providerTransactionId,
    status: response.status,
    amount: response.amount,
    currency: response.currency,
    phoneNumber: response.phoneNumber,
    reference: response.reference,
    description: request.description,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt,
  };

  transactions = [transaction, ...transactions];
  return response;
}

/**
 * Check the current status of a transaction.
 */
export async function checkTransactionStatus(
  transactionId: string,
  provider: PaymentProvider
): Promise<Transaction> {
  let result: Transaction;

  switch (provider) {
    case PaymentProvider.AIRTEL_MONEY:
      result = await checkAirtelTransactionStatus(transactionId);
      break;
    case PaymentProvider.MOOV_MONEY:
      result = await checkMoovTransactionStatus(transactionId);
      break;
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }

  // Update local store
  transactions = transactions.map((tx) =>
    tx.id === transactionId ? { ...tx, ...result, updatedAt: new Date().toISOString() } : tx
  );

  return result;
}

/**
 * Process a payment callback from a provider webhook.
 */
export function processCallback(callback: PaymentCallback): Transaction | null {
  const index = transactions.findIndex(
    (tx) => tx.id === callback.transactionId || tx.providerTransactionId === callback.providerTransactionId
  );

  if (index === -1) return null;

  const updated: Transaction = {
    ...transactions[index],
    status: callback.status,
    providerTransactionId: callback.providerTransactionId,
    callbackReceivedAt: callback.timestamp,
    updatedAt: new Date().toISOString(),
  };

  transactions[index] = updated;
  return updated;
}

/**
 * Poll for transaction status updates until terminal state or timeout.
 */
export async function pollTransactionStatus(
  transactionId: string,
  provider: PaymentProvider,
  onStatusChange?: (status: TransactionStatus) => void
): Promise<Transaction> {
  let attempts = 0;
  let lastStatus: TransactionStatus = TransactionStatus.PENDING;

  while (attempts < MAX_POLL_ATTEMPTS) {
    try {
      const result = await checkTransactionStatus(transactionId, provider);

      if (result.status !== lastStatus) {
        lastStatus = result.status;
        onStatusChange?.(result.status);
      }

      // Stop polling on terminal states
      if (
        result.status === TransactionStatus.SUCCESS ||
        result.status === TransactionStatus.FAILED ||
        result.status === TransactionStatus.CANCELLED ||
        result.status === TransactionStatus.TIMEOUT ||
        result.status === TransactionStatus.REFUNDED
      ) {
        return result;
      }
    } catch {
      // Continue polling on transient errors
    }

    attempts++;
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  // Return last known state on timeout
  const tx = transactions.find((t) => t.id === transactionId);
  if (tx) {
    tx.status = TransactionStatus.TIMEOUT;
    tx.updatedAt = new Date().toISOString();
    return tx;
  }

  throw new Error(`Transaction ${transactionId} not found`);
}

/**
 * Get all transactions (most recent first).
 */
export function getTransactions(): Transaction[] {
  return [...transactions];
}

/**
 * Get a single transaction by ID.
 */
export function getTransaction(id: string): Transaction | undefined {
  return transactions.find((tx) => tx.id === id);
}

/**
 * Calculate payment statistics for the dashboard.
 */
export function getPaymentStats(): PaymentStats {
  const total = transactions.length;
  const successful = transactions.filter((tx) => tx.status === TransactionStatus.SUCCESS).length;
  const failed = transactions.filter((tx) => tx.status === TransactionStatus.FAILED).length;
  const pending = transactions.filter(
    (tx) =>
      tx.status === TransactionStatus.PENDING ||
      tx.status === TransactionStatus.INITIATED ||
      tx.status === TransactionStatus.PROCESSING
  ).length;

  const totalXAF = transactions
    .filter((tx) => tx.currency === Currency.XAF && tx.status === TransactionStatus.SUCCESS)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalXOF = transactions
    .filter((tx) => tx.currency === Currency.XOF && tx.status === TransactionStatus.SUCCESS)
    .reduce((sum, tx) => sum + tx.amount, 0);

  return {
    totalTransactions: total,
    successfulTransactions: successful,
    failedTransactions: failed,
    pendingTransactions: pending,
    totalAmountXAF: totalXAF,
    totalAmountXOF: totalXOF,
    successRate: total > 0 ? (successful / total) * 100 : 0,
  };
}

/**
 * Seed demo transactions for development/testing.
 */
export function seedDemoTransactions(): void {
  if (transactions.length > 0) return;

  const demoData: Transaction[] = [
    {
      id: uuidv4(),
      provider: PaymentProvider.AIRTEL_MONEY,
      providerTransactionId: `AM-${Date.now()}-001`,
      status: TransactionStatus.SUCCESS,
      amount: 15000,
      currency: Currency.XAF,
      phoneNumber: "+24174123456",
      reference: `MBOLO-DEMO-001`,
      description: "Achat de produits alimentaires",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3500000).toISOString(),
      callbackReceivedAt: new Date(Date.now() - 3500000).toISOString(),
    },
    {
      id: uuidv4(),
      provider: PaymentProvider.MOOV_MONEY,
      providerTransactionId: `MM-${Date.now()}-002`,
      status: TransactionStatus.SUCCESS,
      amount: 25000,
      currency: Currency.XAF,
      phoneNumber: "+24162789012",
      reference: `MBOLO-DEMO-002`,
      description: "Paiement facture",
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      updatedAt: new Date(Date.now() - 7100000).toISOString(),
      callbackReceivedAt: new Date(Date.now() - 7100000).toISOString(),
    },
    {
      id: uuidv4(),
      provider: PaymentProvider.AIRTEL_MONEY,
      providerTransactionId: `AM-${Date.now()}-003`,
      status: TransactionStatus.FAILED,
      amount: 5000,
      currency: Currency.XOF,
      phoneNumber: "+22796543210",
      reference: `MBOLO-DEMO-003`,
      description: "Abonnement mensuel",
      createdAt: new Date(Date.now() - 10800000).toISOString(),
      updatedAt: new Date(Date.now() - 10700000).toISOString(),
      failureReason: "Solde insuffisant",
    },
    {
      id: uuidv4(),
      provider: PaymentProvider.MOOV_MONEY,
      status: TransactionStatus.PENDING,
      amount: 8500,
      currency: Currency.XAF,
      phoneNumber: "+22670112233",
      reference: `MBOLO-DEMO-004`,
      description: "Commande en ligne",
      createdAt: new Date(Date.now() - 300000).toISOString(),
      updatedAt: new Date(Date.now() - 300000).toISOString(),
    },
    {
      id: uuidv4(),
      provider: PaymentProvider.AIRTEL_MONEY,
      providerTransactionId: `AM-${Date.now()}-005`,
      status: TransactionStatus.SUCCESS,
      amount: 50000,
      currency: Currency.XAF,
      phoneNumber: "+24177654321",
      reference: `MBOLO-DEMO-005`,
      description: "Gros achat boutique",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86300000).toISOString(),
      callbackReceivedAt: new Date(Date.now() - 86300000).toISOString(),
    },
  ];

  transactions = demoData;
}
