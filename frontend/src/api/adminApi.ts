import { apiClient } from './client';
import { Return } from './userApi';

export interface ManualReviewItem {
  return_id: number;
  order_id: string;
  product_name: string;
  product_category: string;
  damage_type: string;
  description: string;
  status: string;
  created_at: string;
}

export interface ManualReviewDetail extends Return {
  order: {
    id: number;
    order_id: string;
    customer_id: string;
    product_name: string;
    product_category: string;
    purchase_date: string;
    status: string;
    created_at: string;
    updated_at: string;
  };
}

export interface AdminDecision {
  decision: 'APPROVED' | 'REJECTED';
  note: string;
}

export const adminApi = {
  // Get all pending manual reviews
  getManualReviews: async (): Promise<ManualReviewItem[]> => {
    const response = await apiClient.get<ManualReviewItem[]>('/api/admin/manual-reviews');
    return response.data;
  },

  // Get manual review detail
  getManualReviewDetail: async (returnId: number): Promise<ManualReviewDetail> => {
    const response = await apiClient.get<ManualReviewDetail>(`/api/admin/manual-reviews/${returnId}`);
    return response.data;
  },

  // Submit admin decision
  submitDecision: async (returnId: number, decision: AdminDecision): Promise<Return> => {
    const response = await apiClient.post<Return>(`/api/admin/manual-reviews/${returnId}/decision`, decision);
    return response.data;
  },

  // Get all AI-approved returns
  getAiApprovedReturns: async (): Promise<ManualReviewItem[]> => {
    const response = await apiClient.get<ManualReviewItem[]>('/api/admin/ai-approved');
    return response.data;
  },

  // Get all AI-rejected returns
  getAiRejectedReturns: async (): Promise<ManualReviewItem[]> => {
    const response = await apiClient.get<ManualReviewItem[]>('/api/admin/ai-rejected');
    return response.data;
  },

  // Get AI decision detail
  getAiDecisionDetail: async (returnId: number): Promise<ManualReviewDetail> => {
    const response = await apiClient.get<ManualReviewDetail>(`/api/admin/ai-decisions/${returnId}`);
    return response.data;
  },

  // Get manual review history (completed reviews)
  getManualReviewHistory: async (): Promise<ManualReviewItem[]> => {
    const response = await apiClient.get<ManualReviewItem[]>('/api/admin/manual-review-history');
    return response.data;
  },

  // Get manual review history detail
  getManualReviewHistoryDetail: async (returnId: number): Promise<ManualReviewDetail> => {
    const response = await apiClient.get<ManualReviewDetail>(`/api/admin/manual-review-history/${returnId}`);
    return response.data;
  },
};

