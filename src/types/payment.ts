/** Supported mobile money payment providers */
export enum PaymentProvider {
  AIRTEL_MONEY = "airtel_money",
  MOOV_MONEY = "moov_money",
}

/** Transaction lifecycle states */
export enum TransactionStatus {
  PENDING = "pending",
  INITIATED = "initiated",
  PROCESSING = "processing",
  SUCCESS = "success",
  FAILED = "failed",
  CANCELLED = "cancelled",
  TIMEOUT = "timeout",
  REFUNDED = "refunded",
}

/** Supported currencies for Central/West Africa */
export enum Currency {
  XAF = "XAF", // Central African CFA franc
  XOF = "XOF", // West African CFA franc
}

/** Country codes relevant to the region */
export enum CountryCode {
  GA = "GA", // Gabon
  CG = "CG", // Congo
  CD = "CD", // DR Congo
  CM = "CM", // Cameroon
  TD = "TD", // Chad
  CF = "CF", // Central African Republic
  BF = "BF", // Burkina Faso
  CI = "CI", // Cote d'Ivoire
  NE = "NE", // Niger
  TG = "TG", // Togo
  BJ = "BJ", // Benin
}

/** Request to initiate a payment */
export interface PaymentRequest {
  amount: number;
  currency: Currency;
  phoneNumber: string;
  provider: PaymentProvider;
  reference: string;
  description?: string;
  merchantId?: string;
  callbackUrl?: string;
  metadata?: Record<string, string>;
}

/** Response from a payment initiation */
export interface PaymentResponse {
  transactionId: string;
  provider: PaymentProvider;
  status: TransactionStatus;
  reference: string;
  amount: number;
  currency: Currency;
  phoneNumber: string;
  createdAt: string;
  updatedAt: string;
  providerTransactionId?: string;
  message?: string;
}

/** Callback payload received from providers */
export interface PaymentCallback {
  transactionId: string;
  providerTransactionId: string;
  status: TransactionStatus;
  amount: number;
  currency: Currency;
  phoneNumber: string;
  timestamp: string;
  provider: PaymentProvider;
  rawPayload?: Record<string, unknown>;
}

/** Full transaction record for the merchant dashboard */
export interface Transaction {
  id: string;
  provider: PaymentProvider;
  providerTransactionId?: string;
  status: TransactionStatus;
  amount: number;
  currency: Currency;
  phoneNumber: string;
  reference: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  callbackReceivedAt?: string;
  metadata?: Record<string, string>;
  failureReason?: string;
}

/** Summary statistics for the merchant dashboard */
export interface PaymentStats {
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  pendingTransactions: number;
  totalAmountXAF: number;
  totalAmountXOF: number;
  successRate: number;
}

/** Provider-specific configuration */
export interface ProviderConfig {
  provider: PaymentProvider;
  apiBaseUrl: string;
  apiKey: string;
  apiSecret: string;
  merchantId: string;
  callbackUrl: string;
  environment: "sandbox" | "production";
  enabled: boolean;
}

/** Airtel Money specific auth token */
export interface AirtelAuthToken {
  accessToken: string;
  expiresIn: number;
  tokenType: string;
  issuedAt: number;
}

/** Airtel Money payment request body */
export interface AirtelPaymentRequestBody {
  reference: string;
  subscriber: {
    country: string;
    currency: string;
    msisdn: string;
  };
  transaction: {
    amount: number;
    country: string;
    currency: string;
    id: string;
  };
}

/** Moov Money payment request body */
export interface MoovPaymentRequestBody {
  amount: number;
  currency: string;
  customerPhone: string;
  description: string;
  transactionId: string;
  callbackUrl: string;
  merchantId: string;
}

/** Phone number prefix to provider mapping */
export interface PhonePrefixMapping {
  prefix: string;
  provider: PaymentProvider;
  country: CountryCode;
  description: string;
}
