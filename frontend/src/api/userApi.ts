import { apiClient } from './client';

export interface Order {
  id: number;
  order_id: string;
  customer_id: string;
  product_name: string;
  product_category: string;
  purchase_date: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ReturnRequest {
  order_id: string;
  description: string;
  damage_type: 'PHYSICAL' | 'FUNCTIONAL' | 'COSMETIC' | 'PACKAGING' | 'MISSING_PARTS' | 'WRONG_ITEM' | 'SIZE_ISSUE' | 'COLOR_ISSUE' | 'QUALITY_ISSUE' | 'OTHER';
  category: string;
  media_files?: string[];
  media_base64?: Array<{
    data: string;
    mime_type: string;
    filename?: string;
  }>;
}

export interface Return {
  id: number;
  order_id: string;
  damage_type: string;
  description: string;
  status: string;
  ai_decision?: string | null; // 'APPROVED' | 'REJECTED' | 'ESCALATE_TO_HUMAN'
  ai_confidence?: number | null;
  ai_reason?: string | null;
  admin_decision?: string | null;
  admin_note?: string | null;
  media_files?: string | null;
  probable_cause?: string | null; // 'manufacturing' | 'user_damage' | 'uncertain'
  decision_type?: string | null; // Same as ai_decision
  escalation_reason?: string | null;
  created_at: string;
  updated_at: string;
  order?: Order;
}

export interface ReturnWithOrder extends Return {
  order: Order;
}

export const userApi = {
  // Get all orders, optionally filtered by category
  getOrders: async (category?: string): Promise<Order[]> => {
    const params = category ? { category } : {};
    const response = await apiClient.get<Order[]>('/api/user/orders', { params });
    return response.data;
  },

  // Get order details
  getOrder: async (orderId: string): Promise<Order> => {
    const response = await apiClient.get<Order>(`/api/user/orders/${orderId}`);
    return response.data;
  },

  // Create return request
  createReturn: async (returnData: ReturnRequest): Promise<Return> => {
    const response = await apiClient.post<Return>('/api/user/returns', returnData);
    return response.data;
  },

  // Get return by order ID
  getReturn: async (orderId: string): Promise<ReturnWithOrder> => {
    const response = await apiClient.get<ReturnWithOrder>(`/api/user/returns/${orderId}`);
    return response.data;
  },

  // Get all returns for the user
  getAllReturns: async (): Promise<ReturnWithOrder[]> => {
    const response = await apiClient.get<ReturnWithOrder[]>('/api/user/all-returns');
    return response.data;
  },
};

