import axios, { AxiosInstance } from 'axios';

const API_BASE = (import.meta as any).env.VITE_API_URL || '/api';

class ApiService {
  private http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: API_BASE,
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true,
    });

    this.http.interceptors.response.use(
      (res) => res,
      (err) => {
        if (err.response?.status === 401) {
          window.location.href = '/login';
        }
        return Promise.reject(err);
      },
    );
  }

  getBaseURL() {
    return API_BASE;
  }

  async login(email: string, password: string) {
    const res = await this.http.post('/auth/login', { email, password });
    return res.data;
  }

  async register(data: { email: string; password: string; name: string; role?: string }) {
    const res = await this.http.post('/auth/register', data);
    return res.data;
  }

  async logout() {
    const res = await this.http.post('/auth/logout');
    return res.data;
  }

  async getMe() {
    const res = await this.http.get('/auth/me');
    return res.data;
  }

  async getMenuCategories() {
    const res = await this.http.get('/menu/categories');
    return res.data;
  }

  async getMenuItems(categoryId?: string, availableOnly = true) {
    const res = await this.http.get('/menu/items', {
      params: { categoryId, available: availableOnly },
    });
    return res.data;
  }

  async getMenuItem(id: string) {
    const res = await this.http.get(`/menu/items/${id}`);
    return res.data;
  }

  async getMenuItemModifiers(itemId: string) {
    const res = await this.http.get(`/menu/items/${itemId}/modifiers`);
    return res.data;
  }

  async createMenuItem(data: any) {
    const res = await this.http.post('/menu/items', data);
    return res.data;
  }

  async createOrder(data: any) {
    const res = await this.http.post('/orders', data);
    return res.data;
  }

  async getOrders(params?: any) {
    const res = await this.http.get('/orders', { params });
    return res.data;
  }

  async getOrder(id: string) {
    const res = await this.http.get(`/orders/${id}`);
    return res.data;
  }

  async getOrderStatus(id: string) {
    const res = await this.http.get(`/orders/${id}/status`);
    return res.data;
  }

  async initiatePayment(orderId: string, customerInfo: { email: string; phone: string }) {
    const res = await this.http.post(`/payments/initiate/${orderId}`, customerInfo);
    return res.data;
  }

  async recordCashPayment(orderId: string, amount: number) {
    const res = await this.http.post(`/payments/cash/${orderId}`, { amount });
    return res.data;
  }

  async checkAvailability(tableId: string, reservedFor: string, durationMins?: number) {
    const res = await this.http.get('/reservations/availability', {
      params: { tableId, reservedFor, durationMins },
    });
    return res.data;
  }

  async createReservation(data: any) {
    const res = await this.http.post('/reservations', data);
    return res.data;
  }

  async getReservations(params?: any) {
    const res = await this.http.get('/reservations', { params });
    return res.data;
  }

  async getDayAvailability(date: string) {
    const res = await this.http.get('/reservations/availability/day', { params: { date } });
    return res.data;
  }

  async getAnalyticsOverview(from?: string, to?: string) {
    const res = await this.http.get('/analytics/overview', { params: { from, to } });
    return res.data;
  }

  async getOffers() {
    const res = await this.http.get('/offers');
    return res.data;
  }

  async createOffer(data: any) {
    const res = await this.http.post('/offers', data);
    return res.data;
  }

  async validatePromoCode(code: string, amount: number) {
    const res = await this.http.get(`/offers/validate/${code}`, { params: { amount } });
    return res.data;
  }

  async getIngredients() {
    const res = await this.http.get('/inventory/ingredients');
    return res.data;
  }

  async createIngredient(data: any) {
    const res = await this.http.post('/inventory/ingredients', data);
    return res.data;
  }

  async updateIngredient(id: string, data: any) {
    const res = await this.http.patch(`/inventory/ingredients/${id}/stock`, data);
    return res.data;
  }

  async updateIngredientStock(id: string, quantity: number, operation: 'add' | 'subtract') {
    const res = await this.http.patch(`/inventory/ingredients/${id}/stock`, { quantity, operation });
    return res.data;
  }

  async getKitchenTickets() {
    const res = await this.http.get('/kds/tickets');
    return res.data;
  }

  async updateKDSTicketStatus(orderId: string, status: string) {
    const res = await this.http.patch(`/kds/tickets/${orderId}/status`, { status });
    return res.data;
  }

  async getCustomers() {
    const res = await this.http.get('/customers');
    return res.data;
  }

  async openShift(opening_cash_kes: number) {
    const res = await this.http.post('/analytics/shifts/open', { opening_cash_kes });
    return res.data;
  }

  async closeShift(shiftId: string, counted_cash_kes: number) {
    const res = await this.http.patch(`/analytics/shifts/${shiftId}/close`, { counted_cash_kes });
    return res.data;
  }
}

export const api = new ApiService();