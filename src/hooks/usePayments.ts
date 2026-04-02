import { useState, useEffect, useCallback } from "react";
import type { Transaction, PaymentResponse, PaymentStats } from "@/types/payment";
import { PaymentProvider, Currency, TransactionStatus } from "@/types/payment";
import {
  initiatePayment,
  getTransactions,
  getPaymentStats,
  seedDemoTransactions,
  pollTransactionStatus,
  getProviderDisplayName,
  detectProvider,
} from "@/services/payment-service";

interface UsePaymentsReturn {
  transactions: Transaction[];
  stats: PaymentStats;
  isLoading: boolean;
  error: string | null;
  submitPayment: (
    amount: number,
    currency: Currency,
    phoneNumber: string,
    provider: PaymentProvider,
    description?: string
  ) => Promise<PaymentResponse | null>;
  refreshTransactions: () => void;
  detectProvider: (phoneNumber: string) => PaymentProvider | null;
  getProviderDisplayName: (provider: PaymentProvider) => string;
  activePayment: PaymentResponse | null;
  clearActivePayment: () => void;
}

export function usePayments(): UsePaymentsReturn {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<PaymentStats>({
    totalTransactions: 0,
    successfulTransactions: 0,
    failedTransactions: 0,
    pendingTransactions: 0,
    totalAmountXAF: 0,
    totalAmountXOF: 0,
    successRate: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePayment, setActivePayment] = useState<PaymentResponse | null>(null);

  const refreshTransactions = useCallback(() => {
    const txList = getTransactions();
    setTransactions(txList);
    setStats(getPaymentStats());
  }, []);

  useEffect(() => {
    seedDemoTransactions();
    refreshTransactions();
  }, [refreshTransactions]);

  const submitPayment = useCallback(
    async (
      amount: number,
      currency: Currency,
      phoneNumber: string,
      provider: PaymentProvider,
      description?: string
    ): Promise<PaymentResponse | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await initiatePayment(amount, currency, phoneNumber, provider, description);
        setActivePayment(response);
        refreshTransactions();

        // Start polling for status updates in the background
        pollTransactionStatus(response.transactionId, provider, (status) => {
          refreshTransactions();
          if (
            status === TransactionStatus.SUCCESS ||
            status === TransactionStatus.FAILED ||
            status === TransactionStatus.CANCELLED
          ) {
            setActivePayment(null);
          }
        }).catch(() => {
          // Polling stopped, refresh one last time
          refreshTransactions();
        });

        return response;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Payment initiation failed";
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [refreshTransactions]
  );

  const clearActivePayment = useCallback(() => {
    setActivePayment(null);
  }, []);

  return {
    transactions,
    stats,
    isLoading,
    error,
    submitPayment,
    refreshTransactions,
    detectProvider,
    getProviderDisplayName,
    activePayment,
    clearActivePayment,
  };
}
