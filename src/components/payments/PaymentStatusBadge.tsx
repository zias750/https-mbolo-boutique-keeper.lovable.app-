import { CheckCircle, XCircle, Clock, Loader2, Ban, RefreshCw, AlertTriangle } from "lucide-react";
import { TransactionStatus } from "@/types/payment";

interface PaymentStatusBadgeProps {
  status: TransactionStatus;
  size?: "sm" | "md";
}

const statusConfig: Record<
  TransactionStatus,
  { label: string; color: string; bg: string; icon: React.ElementType }
> = {
  [TransactionStatus.PENDING]: {
    label: "En attente",
    color: "text-yellow-700",
    bg: "bg-yellow-50 border-yellow-200",
    icon: Clock,
  },
  [TransactionStatus.INITIATED]: {
    label: "Initie",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
    icon: Loader2,
  },
  [TransactionStatus.PROCESSING]: {
    label: "En cours",
    color: "text-indigo-700",
    bg: "bg-indigo-50 border-indigo-200",
    icon: Loader2,
  },
  [TransactionStatus.SUCCESS]: {
    label: "Reussi",
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
    icon: CheckCircle,
  },
  [TransactionStatus.FAILED]: {
    label: "Echoue",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    icon: XCircle,
  },
  [TransactionStatus.CANCELLED]: {
    label: "Annule",
    color: "text-gray-700",
    bg: "bg-gray-50 border-gray-200",
    icon: Ban,
  },
  [TransactionStatus.TIMEOUT]: {
    label: "Expire",
    color: "text-orange-700",
    bg: "bg-orange-50 border-orange-200",
    icon: AlertTriangle,
  },
  [TransactionStatus.REFUNDED]: {
    label: "Rembourse",
    color: "text-purple-700",
    bg: "bg-purple-50 border-purple-200",
    icon: RefreshCw,
  },
};

export function PaymentStatusBadge({ status, size = "sm" }: PaymentStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const isAnimated =
    status === TransactionStatus.INITIATED || status === TransactionStatus.PROCESSING;

  const sizeClasses = size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm";
  const iconSize = size === "sm" ? 12 : 16;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${config.color} ${config.bg} ${sizeClasses}`}
    >
      <Icon size={iconSize} className={isAnimated ? "animate-spin" : ""} />
      {config.label}
    </span>
  );
}
