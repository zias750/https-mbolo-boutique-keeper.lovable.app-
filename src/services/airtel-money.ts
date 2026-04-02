import { v4 as uuidv4 } from "uuid";
import type {
  AirtelAuthToken,
  AirtelPaymentRequestBody,
  PaymentRequest,
  PaymentResponse,
  Transaction,
  TransactionStatus,
} from "@/types/payment";
import { PaymentProvider, Currency } from "@/types/payment";

const AIRTEL_CONFIG = {
  apiBaseUrl: import.meta.env.VITE_AIRTEL_API_URL || "https://openapiuat.airtel.africa",
  clientId: import.meta.env.VITE_AIRTEL_CLIENT_ID || "",
  clientSecret: import.meta.env.VITE_AIRTEL_CLIENT_SECRET || "",
  environment: (import.meta.env.VITE_AIRTEL_ENV || "sandbox") as "sandbox" | "production",
};

/** Cached auth token */
let cachedToken: AirtelAuthToken | null = null;

/**
 * Get Airtel Money OAuth2 access token.
 * Caches the token and refreshes when expired.
 */
export async function getAirtelAuthToken(): Promise<AirtelAuthToken> {
  if (cachedToken && Date.now() < cachedToken.issuedAt + cachedToken.expiresIn * 1000 - 60_000) {
    return cachedToken;
  }

  const response = await fetch(`${AIRTEL_CONFIG.apiBaseUrl}/auth/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: AIRTEL_CONFIG.clientId,
      client_secret: AIRTEL_CONFIG.clientSecret,
      grant_type: "client_credentials",
    }),
  });

  if (!response.ok) {
    throw new Error(`Airtel auth failed: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  cachedToken = {
    accessToken: data.access_token,
    expiresIn: data.expires_in,
    tokenType: data.token_type,
    issuedAt: Date.now(),
  };
  return cachedToken;
}

/**
 * Map Airtel status string to our TransactionStatus enum.
 */
function mapAirtelStatus(status: string): TransactionStatus {
  const statusMap: Record<string, TransactionStatus> = {
    TIP: "initiated" as TransactionStatus,
    TF: "failed" as TransactionStatus,
    TS: "success" as TransactionStatus,
    TA: "cancelled" as TransactionStatus,
  };
  return statusMap[status] || ("pending" as TransactionStatus);
}

/**
 * Initiate an Airtel Money payment (USSD push to customer phone).
 */
export async function initiateAirtelPayment(request: PaymentRequest): Promise<PaymentResponse> {
  const token = await getAirtelAuthToken();
  const transactionId = uuidv4();

  const countryCode = extractCountryFromPhone(request.phoneNumber);
  const msisdn = request.phoneNumber.replace(/^\+?\d{1,3}/, "");

  const body: AirtelPaymentRequestBody = {
    reference: request.reference,
    subscriber: {
      country: countryCode,
      currency: request.currency,
      msisdn,
    },
    transaction: {
      amount: request.amount,
      country: countryCode,
      currency: request.currency,
      id: transactionId,
    },
  };

  const response = await fetch(`${AIRTEL_CONFIG.apiBaseUrl}/merchant/v1/payments/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token.accessToken}`,
      "X-Country": countryCode,
      "X-Currency": request.currency,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Airtel payment initiation failed: ${response.status} - ${JSON.stringify(errorData)}`
    );
  }

  const data = await response.json();
  const now = new Date().toISOString();

  return {
    transactionId,
    provider: PaymentProvider.AIRTEL_MONEY,
    status: mapAirtelStatus(data.data?.transaction?.status || "TIP"),
    reference: request.reference,
    amount: request.amount,
    currency: request.currency,
    phoneNumber: request.phoneNumber,
    createdAt: now,
    updatedAt: now,
    providerTransactionId: data.data?.transaction?.id,
    message: data.status?.message || "Payment initiated",
  };
}

/**
 * Check the status of an Airtel Money transaction.
 */
export async function checkAirtelTransactionStatus(transactionId: string): Promise<Transaction> {
  const token = await getAirtelAuthToken();

  const response = await fetch(
    `${AIRTEL_CONFIG.apiBaseUrl}/standard/v1/payments/${transactionId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token.accessToken}`,
        "X-Country": "GA",
        "X-Currency": Currency.XAF,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Airtel status check failed: ${response.status}`);
  }

  const data = await response.json();
  const txData = data.data?.transaction || {};
  const now = new Date().toISOString();

  return {
    id: transactionId,
    provider: PaymentProvider.AIRTEL_MONEY,
    providerTransactionId: txData.airtel_money_id,
    status: mapAirtelStatus(txData.status || ""),
    amount: parseFloat(txData.amount || "0"),
    currency: (txData.currency as Currency) || Currency.XAF,
    phoneNumber: txData.msisdn || "",
    reference: txData.id || transactionId,
    createdAt: now,
    updatedAt: now,
    description: txData.message,
  };
}

/**
 * Extract country code from phone number.
 * Maps common Central/West African dial codes to ISO country codes.
 */
function extractCountryFromPhone(phoneNumber: string): string {
  const cleaned = phoneNumber.replace(/[^0-9+]/g, "");
  const prefixMap: Record<string, string> = {
    "+241": "GA", // Gabon
    "+242": "CG", // Congo
    "+243": "CD", // DR Congo
    "+237": "CM", // Cameroon
    "+235": "TD", // Chad
    "+236": "CF", // Central African Republic
    "+226": "BF", // Burkina Faso
    "+225": "CI", // Cote d'Ivoire
    "+227": "NE", // Niger
    "+228": "TG", // Togo
    "+229": "BJ", // Benin
  };
  for (const [prefix, country] of Object.entries(prefixMap)) {
    if (cleaned.startsWith(prefix)) return country;
  }
  return "GA"; // Default to Gabon
}
