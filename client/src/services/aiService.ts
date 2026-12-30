import axios, { AxiosInstance } from 'axios';

const API_BASE = (import.meta as any).env.VITE_API_URL || '/api';

class AIService {
  private http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: API_BASE,
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true,
    });
  }

  async getProviders() {
    const res = await this.http.get('/api/ai/providers');
    return res.data;
  }

  async validateKeys() {
    const res = await this.http.get('/api/ai/validate-keys');
    return res.data;
  }

  async analyzeImage(file: File, prompt: string, provider: string = 'gemini') {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('prompt', prompt);
    formData.append('provider', provider);

    const res = await this.http.post('/api/ai/analyze', formData);
    return res.data;
  }

  async extractMenuItems(imageFile: File) {
    const formData = new FormData();
    formData.append('image', imageFile);

    const res = await this.http.post('/api/menu/extract', formData);
    return res.data;
  }

  async extractReceipt(imageFile: File) {
    const formData = new FormData();
    formData.append('image', imageFile);

    const res = await this.http.post('/payments/receipt/extract', formData);
    return res.data;
  }

  async extractInventory(imageFile: File) {
    const formData = new FormData();
    formData.append('image', imageFile);

    const res = await this.http.post('/inventory/scan', formData);
    return res.data;
  }

  async saveAIConfig(data: { provider: string; apiKey: string }) {
    const res = await this.http.post('/payments/webhooks/pesapal/ipn', data);
    return res.data;
  }
}

export const aiService = new AIService();