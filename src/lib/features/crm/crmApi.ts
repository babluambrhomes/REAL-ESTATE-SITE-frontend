import { apiClient } from "@/lib/axios";

export interface ApiEnquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message?: string;
  source?: string;
  type?: string;
  status: "NEW" | "CONTACTED" | "SITE_VISIT" | "CONVERTED" | "NOT_RESPOND" | "CANCELLED";
  comment?: string;
  visitDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  createdAt: string;
  property?: {
    id: string;
    title: string;
    slug?: string;
    city?: string;
    propertyType?: string;
    minPrice?: number | string;
    featuredImage?: string | null;
  };
  seller?: {
    id?: string;
    name?: string;
    slug?: string;
    headline?: string;
  } | null;
}

export interface ApiSiteVisit {
  id: string;
  visitDate: string;
  startTime: string;
  endTime?: string;
  status: "REQUESTED" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "RESCHEDULED";
  meetingPoint?: string;
  comment?: string;
  name?: string;
  phone?: string;
  email?: string;
  createdAt: string;
  property?: {
    id: string;
    title: string;
    city?: string;
  };
}

export interface ApiCommonQuestion {
  id: string;
  question: string;
  answer?: string | null;
  status?: string;
  propertyId?: string | null;
  sellerId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  property?: {
    id: string;
    title: string;
    city?: string;
  } | null;
}

function toIsoDateTime(visitDate: string, rawTime?: string): string | undefined {
  if (!rawTime) return undefined;
  const trimmed = rawTime.trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) return trimmed;
  const hmMatch = trimmed.match(/^(\d{1,2}):(\d{2})/);
  if (hmMatch) {
    const h = hmMatch[1].padStart(2, "0");
    const m = hmMatch[2];
    return `${visitDate.slice(0, 10)}T${h}:${m}:00.000Z`;
  }
  return trimmed;
}

export const crmApi = {
  // Buyer: fetch logged-in buyer's submitted enquiries & site visits
  getMyLeadInquiries: (params?: {
    page?: number;
    limit?: number;
    type?: "GENERAL" | "SITE_VISIT" | string;
    status?: string;
  }) =>
    apiClient
      .get<{
        statusCode: number;
        success: boolean;
        data: ApiEnquiry[] | { data: ApiEnquiry[]; meta?: Record<string, unknown> };
      }>("/lead-inquiries/me", {
        params: params?.limit ? { ...params, limit: Math.min(params.limit, 50) } : params,
      })
      .then((res) => res.data),

  getMyLeadInquiry: (id: string) =>
    apiClient
      .get<{ statusCode: number; success: boolean; data: ApiEnquiry }>(
        `/lead-inquiries/me/${encodeURIComponent(id)}`
      )
      .then((res) => res.data),

  rescheduleMyLeadInquiry: (
    id: string,
    data: { visitDate: string; startTime: string; endTime?: string; comment?: string }
  ) =>
    apiClient
      .patch(`/lead-inquiries/me/${encodeURIComponent(id)}/reschedule`, {
        visitDate: data.visitDate.slice(0, 10),
        startTime: toIsoDateTime(data.visitDate, data.startTime) ?? data.startTime,
        ...(data.endTime
          ? { endTime: toIsoDateTime(data.visitDate, data.endTime) ?? data.endTime }
          : {}),
        ...(data.comment ? { comment: data.comment } : {}),
      })
      .then((res) => res.data),

  cancelMyLeadInquiry: (id: string, reason = "Cancelled by buyer.") =>
    apiClient
      .patch(`/lead-inquiries/me/${encodeURIComponent(id)}/cancel`, { reason })
      .then((res) => res.data),

  // Seller manage endpoints (aligned with Bruno /lead-inquiries/manage)
  getEnquiries: (params?: { page?: number; limit?: number; status?: string; search?: string }) =>
    apiClient
      .get<{ statusCode: number; success: boolean; data: { data: ApiEnquiry[]; meta: Record<string, unknown> } }>(
        "/lead-inquiries/manage",
        { params: params?.limit ? { ...params, limit: Math.min(params.limit, 50) } : params }
      )
      .then((res) => res.data),

  getEnquiryStats: () =>
    apiClient
      .get<{ statusCode: number; success: boolean; data: Record<string, number> }>(
        "/lead-inquiries/manage/stats"
      )
      .then((res) => res.data),

  updateEnquiryStatus: (id: string, status: string, comment?: string) =>
    apiClient
      .patch(`/lead-inquiries/manage/${encodeURIComponent(id)}/status`, comment ? { status, comment } : { status })
      .then((res) => res.data),

  updateEnquiryComment: (id: string, comment: string) =>
    apiClient
      .post(`/lead-inquiries/manage/${encodeURIComponent(id)}/comments`, { comment })
      .then((res) => res.data),

  deleteEnquiry: (id: string) =>
    apiClient
      .delete(`/lead-inquiries/manage/${encodeURIComponent(id)}`)
      .then((res) => res.data),

  getSellerSiteVisits: (params?: { page?: number; limit?: number; status?: string }) =>
    apiClient
      .get<{ statusCode: number; success: boolean; data: { data: ApiSiteVisit[]; meta: Record<string, unknown> } }>(
        "/lead-inquiries/manage",
        {
          params: {
            ...(params?.limit ? { ...params, limit: Math.min(params.limit, 50) } : params),
            type: "SITE_VISIT",
          },
        }
      )
      .then((res) => res.data),

  getSellerSiteVisitStats: () =>
    apiClient
      .get<{ statusCode: number; success: boolean; data: Record<string, number> }>(
        "/lead-inquiries/manage/stats",
        { params: { type: "SITE_VISIT" } }
      )
      .then((res) => res.data),

  updateSiteVisitStatus: (id: string, status: string) =>
    apiClient
      .patch(`/lead-inquiries/manage/${encodeURIComponent(id)}/status`, { status })
      .then((res) => res.data),

  rescheduleSiteVisit: (
    id: string,
    data: { visitDate: string; startTime: string; endTime?: string; comment?: string }
  ) =>
    apiClient
      .patch(`/lead-inquiries/manage/${encodeURIComponent(id)}/reschedule`, {
        visitDate: data.visitDate.slice(0, 10),
        startTime: toIsoDateTime(data.visitDate, data.startTime) ?? data.startTime,
        ...(data.endTime
          ? { endTime: toIsoDateTime(data.visitDate, data.endTime) ?? data.endTime }
          : {}),
        ...(data.comment ? { comment: data.comment } : {}),
      })
      .then((res) => res.data),

  // Buyer Common Questions
  createBuyerQuestion: (data: {
    sellerId?: string;
    organizationId?: string;
    listingId?: string;
    propertyId?: string;
    question: string;
  }) => {
    const { propertyId, ...rest } = data;
    return apiClient
      .post("/common-questions", {
        ...rest,
        ...(data.listingId ?? propertyId ? { listingId: data.listingId ?? propertyId } : {}),
      })
      .then((res) => res.data);
  },

  listMyQuestions: (params?: { page?: number; limit?: number }) =>
    apiClient
      .get<{ statusCode?: number; success?: boolean; data?: ApiCommonQuestion[] | { data?: ApiCommonQuestion[] } }>(
        "/common-questions/me",
        { params }
      )
      .then((res) => res.data),

  getMyQuestion: (questionId: string) =>
    apiClient
      .get(`/common-questions/me/${encodeURIComponent(questionId)}`)
      .then((res) => res.data),

  updateMyQuestion: (questionId: string, question: string) =>
    apiClient
      .patch(`/common-questions/me/${encodeURIComponent(questionId)}`, { question })
      .then((res) => res.data),

  deleteMyQuestion: (questionId: string) =>
    apiClient
      .delete(`/common-questions/me/${encodeURIComponent(questionId)}`)
      .then((res) => res.data),
};
