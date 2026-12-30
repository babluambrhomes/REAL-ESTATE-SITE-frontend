import { apiClient } from "@/lib/axios";

export type BillingCycle = "MONTHLY" | "YEARLY" | "ONE_TIME";
export type TargetAudience = "INDIVIDUAL" | "ORGANIZATION" | "ALL";
export type AddOnCategory = "LISTING" | "LEADS" | "TEAM" | "BOOST";
export type PaymentPurpose = "SUBSCRIPTION" | "ADD_ON";

export interface PlanLimits {
  propertyListings?: number;
  activeListings?: number;
  leadsPerProperty?: number;
  teamMembers?: number;
  [key: string]: number | boolean | string | undefined;
}

export interface SubscriptionPlanItem {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  target: TargetAudience;
  billingCycle: BillingCycle;
  price: number | string;
  currency?: string;
  limits?: PlanLimits;
  features?: string[];
  isActive?: boolean;
  sortOrder?: number;
}

export interface AddOnOptionItem {
  id: string;
  addOnId?: string;
  label?: string | null;
  price: number | string;
  currency?: string;
  quantity?: number | null;
  durationDays?: number | null;
  isActive?: boolean;
  sortOrder?: number;
}

export interface AddOnItem {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  category: AddOnCategory;
  applicableTo: TargetAudience;
  billingCycle: BillingCycle;
  isActive?: boolean;
  sortOrder?: number;
  options?: AddOnOptionItem[];
}

export interface PlanSubscriptionItem {
  id: string;
  planId: string;
  billingCycle: BillingCycle;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
  autoRenew?: boolean;
  plan?: SubscriptionPlanItem;
}

export interface AddOnSubscriptionItem {
  id: string;
  addOnOptionId: string;
  targetEntityId?: string | null;
  totalQuantity?: number | null;
  remainingQuantity?: number | null;
  startDate: string;
  endDate?: string | null;
  status: string;
  addOnOption?: AddOnOptionItem & { addOn?: AddOnItem };
}

export interface MonetizationPaymentItem {
  id: string;
  purpose: PaymentPurpose;
  status: string;
  amount: number | string;
  currency?: string;
  invoiceNumber?: string | null;
  providerPaymentId?: string | null;
  paidAt?: string | null;
  createdAt?: string;
  plan?: SubscriptionPlanItem | null;
}

export interface MonetizationResponse<T> {
  success?: boolean;
  statusCode?: number;
  message?: string;
  data?: T;
}

export function extractMonetizationList<T>(res: unknown): T[] {
  const payload = (res as MonetizationResponse<unknown>)?.data;
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const nested = (payload as { data?: unknown; items?: unknown }).data ??
      (payload as { items?: unknown }).items;
    if (Array.isArray(nested)) return nested as T[];
  }
  return [];
}

export function formatPlanPriceInr(amount: number | string | undefined): string {
  const val = Number(amount ?? 0);
  if (!Number.isFinite(val) || val <= 0) return "₹00";
  return `₹${val.toLocaleString("en-IN")}`;
}

export const monetizationApi = {
  listPublicPlans: (params?: {
    page?: number;
    limit?: number;
    target?: TargetAudience;
    billingCycle?: BillingCycle;
  }) =>
    apiClient
      .get<MonetizationResponse<SubscriptionPlanItem[] | { data?: SubscriptionPlanItem[] }>>(
        "/monetization/plans",
        { params }
      )
      .then((res) => res.data),

  getPublicPlan: (planId: string) =>
    apiClient
      .get<MonetizationResponse<SubscriptionPlanItem>>(
        `/monetization/plans/${encodeURIComponent(planId)}`
      )
      .then((res) => res.data),

  listPublicAddOns: (params?: {
    page?: number;
    limit?: number;
    category?: AddOnCategory;
    applicableTo?: TargetAudience;
  }) =>
    apiClient
      .get<MonetizationResponse<AddOnItem[] | { data?: AddOnItem[] }>>(
        "/monetization/add-ons",
        { params }
      )
      .then((res) => res.data),

  getPublicAddOn: (addOnId: string) =>
    apiClient
      .get<MonetizationResponse<AddOnItem>>(
        `/monetization/add-ons/${encodeURIComponent(addOnId)}`
      )
      .then((res) => res.data),

  listMySubscriptions: (params?: { page?: number; limit?: number; status?: string }) =>
    apiClient
      .get<MonetizationResponse<PlanSubscriptionItem[] | { data?: PlanSubscriptionItem[] }>>(
        "/monetization/subscriptions/me",
        { params }
      )
      .then((res) => res.data),

  getMySubscription: (subscriptionId: string) =>
    apiClient
      .get<MonetizationResponse<PlanSubscriptionItem>>(
        `/monetization/subscriptions/me/${encodeURIComponent(subscriptionId)}`
      )
      .then((res) => res.data),

  subscribePlan: (data: { planId: string; autoRenew?: boolean }) =>
    apiClient
      .post<MonetizationResponse<PlanSubscriptionItem>>("/monetization/subscriptions", data)
      .then((res) => res.data),

  cancelSubscription: (subscriptionId: string, data?: { cancelAtPeriodEnd?: boolean }) =>
    apiClient
      .patch<MonetizationResponse<PlanSubscriptionItem>>(
        `/monetization/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
        data ?? { cancelAtPeriodEnd: true }
      )
      .then((res) => res.data),

  listMyAddOnSubscriptions: (params?: { page?: number; limit?: number; status?: string }) =>
    apiClient
      .get<MonetizationResponse<AddOnSubscriptionItem[] | { data?: AddOnSubscriptionItem[] }>>(
        "/monetization/add-on-subscriptions/me",
        { params }
      )
      .then((res) => res.data),

  subscribeAddOn: (data: { addOnOptionId: string; targetEntityId?: string }) =>
    apiClient
      .post<MonetizationResponse<AddOnSubscriptionItem>>(
        "/monetization/add-on-subscriptions",
        data
      )
      .then((res) => res.data),

  cancelAddOnSubscription: (addOnSubscriptionId: string) =>
    apiClient
      .patch<MonetizationResponse<AddOnSubscriptionItem>>(
        `/monetization/add-on-subscriptions/${encodeURIComponent(addOnSubscriptionId)}/cancel`,
        {}
      )
      .then((res) => res.data),

  listMyPayments: (params?: { page?: number; limit?: number; status?: string }) =>
    apiClient
      .get<MonetizationResponse<MonetizationPaymentItem[] | { data?: MonetizationPaymentItem[] }>>(
        "/monetization/payments/me",
        { params }
      )
      .then((res) => res.data),

  createPaymentOrder: (data: {
    purpose: PaymentPurpose;
    planId?: string;
    addOnOptionId?: string;
    idempotencyKey: string;
  }) =>
    apiClient
      .post<MonetizationResponse<MonetizationPaymentItem>>(
        "/monetization/payments/order",
        data
      )
      .then((res) => res.data),

  confirmPayment: (data: {
    paymentId: string;
    success: boolean;
    providerPaymentId?: string;
    providerSignature?: string;
  }) =>
    apiClient
      .post<MonetizationResponse<MonetizationPaymentItem>>(
        "/monetization/payments/confirm",
        data
      )
      .then((res) => res.data),
};
