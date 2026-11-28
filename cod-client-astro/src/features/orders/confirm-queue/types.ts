import type { OrderBase, OrderProduct, StatusHistoryItem } from "../types";
import type { CallOutcome } from "../../../../../cod-shared/orders/lifecycle";

export type { CallOutcome };

export interface CustomerTrustBadge {
  totalOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  unreachableOrders: number;
  trustScore: "new" | "trusted" | "normal" | "risky";
  summaryText: string;
}

export interface QueueOrder extends OrderBase {
  products?: OrderProduct[];
  statusHistory?: StatusHistoryItem[];
  customerTrust?: CustomerTrustBadge;
  callAttemptsCount: number;
  lastCallOutcome?: CallOutcome | null;
  lastCallAt?: string | null;
  nextCallbackAt?: string | null;
  assignedAgentId?: string | null;
  lockedByAgentId?: string | null;
  lockedAt?: string | null;
}

export interface SubmitCallOutcomePayload {
  outcome: CallOutcome;
  nextCallbackAt?: string | null;
  notes?: string | null;
  customerName?: string;
  phone?: string;
  wilayaId?: number;
  communeId?: string;
  address?: string;
  deliveryType?: "home" | "stop_desk";
}

export interface ConfirmationQueueStats {
  agent: {
    id: string;
    name: string;
    commissionPerConfirmed: number;
    commissionPerDelivered: number;
  };
  today: {
    callsCount: number;
    confirmedCount: number;
    cancelledCount: number;
    conversionRate: number;
    earnedCommission: number;
  };
  month: {
    confirmedCount: number;
    deliveredCount: number;
    earnedCommission: number;
  };
  queue: {
    pendingTotal: number;
    callbacksDue: number;
    newUncalled: number;
  };
}
