import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PesapalService {
  private readonly logger = new Logger(PesapalService.name);
  private token: string | null = null;
  private tokenExpiry: number = 0;

  constructor(private config: ConfigService) {}

  async getAccessToken(): Promise<string> {
    if (this.token && Date.now() < this.tokenExpiry) {
      return this.token;
    }

    const baseUrl = this.config.get<string>('pesapal.baseUrl');
    const consumerKey = this.config.get<string>('pesapal.consumerKey');
    const consumerSecret = this.config.get<string>('pesapal.consumerSecret');

    try {
      const response = await fetch(`${baseUrl}/api/Auth/RequestToken`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consumer_key: consumerKey, consumer_secret: consumerSecret }),
      });

      const data = await response.json();
      this.token = data.token;
      this.tokenExpiry = Date.now() + 4 * 60 * 1000;
      return this.token!;
    } catch (error) {
      this.logger.error('Failed to get Pesapal token', error);
      throw new BadRequestException('Payment provider authentication failed');
    }
  }

  async submitOrder(orderData: {
    merchantReference: string;
    amount: number;
    description: string;
    callbackUrl: string;
    notificationId: string;
    billingAddress: {
      email_address: string;
      phone_number: string;
      country_code: string;
    };
  }) {
    const token = await this.getAccessToken();
    const baseUrl = this.config.get<string>('pesapal.baseUrl');

    try {
      const response = await fetch(`${baseUrl}/api/Transactions/SubmitOrderRequest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...orderData,
          currency: 'KES',
          amount: orderData.amount,
          description: orderData.description,
          callback_url: orderData.callbackUrl,
          notification_id: orderData.notificationId,
          billing_address: orderData.billingAddress,
        }),
      });

      const data = await response.json();

      return {
        orderTrackingId: data.order_tracking_id,
        merchantReference: data.merchant_reference,
        redirectUrl: data.redirect_url,
      };
    } catch (error) {
      this.logger.error('Pesapal submit order failed', error);
      throw new BadRequestException('Payment submission failed');
    }
  }

  async getTransactionStatus(orderTrackingId: string) {
    const token = await this.getAccessToken();
    const baseUrl = this.config.get<string>('pesapal.baseUrl');

    try {
      const response = await fetch(
        `${baseUrl}/api/Transactions/GetTransactionStatus?orderTrackingId=${orderTrackingId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      return await response.json();
    } catch (error) {
      this.logger.error('Pesapal get transaction status failed', error);
      throw new BadRequestException('Failed to verify payment status');
    }
  }
}
