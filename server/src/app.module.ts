import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './modules/auth/auth.module';
import { MenuModule } from './modules/menu/menu.module';
import { OrdersModule } from './modules/orders/orders.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ReservationsModule } from './modules/reservations/reservations.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { KdsModule } from './modules/kds/kds.module';
import { WhatsAppModule } from './modules/whatsapp/whatsapp.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { OffersModule } from './modules/offers/offers.module';
import { CustomersModule } from './modules/customers/customers.module';
// import { AIModule } from './modules/ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'client', 'dist'),
      exclude: ['/api*'],
    }),
    AuthModule,
    MenuModule,
    OrdersModule,
    PaymentsModule,
    ReservationsModule,
    AnalyticsModule,
    KdsModule,
    WhatsAppModule,
    InventoryModule,
    OffersModule,
    CustomersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
