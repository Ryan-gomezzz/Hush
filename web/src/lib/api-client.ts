import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.client.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });

    // Handle token refresh on 401
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401 && typeof window !== 'undefined') {
          const refreshToken = localStorage.getItem('refreshToken');
          if (refreshToken) {
            try {
              const response = await axios.post(`${API_URL}/auth/refresh`, {
                refreshToken,
              });
              localStorage.setItem('accessToken', response.data.accessToken);
              localStorage.setItem('refreshToken', response.data.refreshToken);
              // Retry original request
              if (error.config) {
                error.config.headers.Authorization = `Bearer ${response.data.accessToken}`;
                return this.client.request(error.config);
              }
            } catch {
              // Refresh failed, redirect to login
              localStorage.removeItem('accessToken');
              localStorage.removeItem('refreshToken');
              if (window.location.pathname.startsWith('/admin')) {
                window.location.href = '/admin/login';
              }
            }
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async register(email: string, password: string, name?: string) {
    const { data } = await this.client.post('/auth/register', { email, password, name });
    return data;
  }

  async login(email: string, password: string) {
    const { data } = await this.client.post('/auth/login', { email, password });
    if (data.accessToken && typeof window !== 'undefined') {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
    }
    return data;
  }

  async logout() {
    if (typeof window !== 'undefined') {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await this.client.post('/auth/logout', { refreshToken });
      }
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  }

  async getMe() {
    const { data } = await this.client.get('/auth/me');
    return data;
  }

  // Products
  async getProducts(page = 1, limit = 20, search?: string) {
    const { data } = await this.client.get('/products', {
      params: { page, limit, search },
    });
    return data;
  }

  async getProduct(slug: string) {
    const { data } = await this.client.get(`/products/${slug}`);
    return data;
  }

  async createProduct(product: any) {
    const { data } = await this.client.post('/products', product);
    return data;
  }

  async updateProduct(id: string, product: any) {
    const { data } = await this.client.put(`/products/${id}`, product);
    return data;
  }

  async deleteProduct(id: string) {
    const { data } = await this.client.delete(`/products/${id}`);
    return data;
  }

  // Inventory
  async getInventory(productId: string) {
    const { data } = await this.client.get(`/inventory/${productId}`);
    return data;
  }

  async updateInventory(productId: string, qty: number) {
    const { data } = await this.client.put(`/inventory/${productId}`, { qty });
    return data;
  }

  async bulkUpdateInventory(updates: Array<{ productId: string; qty: number }>) {
    const { data } = await this.client.post('/inventory/bulk-update', { updates });
    return data;
  }

  // Coupons
  async validateCoupon(code: string, cartTotal: number) {
    const { data } = await this.client.post('/coupons/validate', { code, cartTotal });
    return data;
  }

  async getCoupons() {
    const { data } = await this.client.get('/coupons');
    return data;
  }

  async createCoupon(coupon: any) {
    const { data } = await this.client.post('/coupons', coupon);
    return data;
  }

  async updateCoupon(id: string, coupon: any) {
    const { data } = await this.client.put(`/coupons/${id}`, coupon);
    return data;
  }

  async deleteCoupon(id: string) {
    const { data } = await this.client.delete(`/coupons/${id}`);
    return data;
  }

  // Orders
  async createOrder(order: any) {
    const { data } = await this.client.post('/orders', order);
    return data;
  }

  async getOrders(page = 1, limit = 20) {
    const { data } = await this.client.get('/orders', { params: { page, limit } });
    return data;
  }

  async getOrder(id: string) {
    const { data } = await this.client.get(`/orders/${id}`);
    return data;
  }

  async fulfillOrder(id: string) {
    const { data } = await this.client.post(`/orders/${id}/fulfill`);
    return data;
  }

  async cancelOrder(id: string) {
    const { data } = await this.client.post(`/orders/${id}/cancel`);
    return data;
  }

  // Chatbot
  async queryChatbot(sessionId: string | undefined, userMessage: string) {
    const { data } = await this.client.post('/chatbot/query', { sessionId, userMessage });
    return data;
  }

  async uploadDocument(fileName: string, content: string, metadata?: any) {
    const { data } = await this.client.post('/chatbot/upload', { fileName, content, metadata });
    return data;
  }

  // Analytics
  async trackEvent(eventType: string, payload: any) {
    const { data } = await this.client.post('/events', { eventType, payload });
    return data;
  }

  async getAdminMetrics(startDate?: string, endDate?: string) {
    const { data } = await this.client.get('/admin/metrics', {
      params: { startDate, endDate },
    });
    return data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;

