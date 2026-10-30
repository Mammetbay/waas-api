import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { TenancyModule } from './_tenancy/tenancy.module';
import { TenantMiddleware } from './_tenancy/tenant.middleware';
import { TenantsModule } from './tenants/tenants.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoryModule } from './category/category.module';
import { ProductsModule } from './products/products.module';
import { DiscountsModule } from './discounts/discounts.module';
import { OrdersModule } from './orders/orders.module';
import { OrderItemsModule } from './order-items/order-items.module';
import { QuotesModule } from './quotes/quotes.module';
import { LocationsModule } from './locations/locations.module';
import { MenusModule } from './menus/menus.module';
import { MenuProductsModule } from './menu-products/menu-products.module';
import { ProductLocationsModule } from './product-locations/product-locations.module';
import { StorefrontSettingsModule } from './storefront-settings/storefront-settings.module';
import { TasksModule } from './tasks/tasks.module';
import { CustomersModule } from './customers/customers.module';
import { MediaModule } from './media/media.module';
import { GalleryModule } from './gallery/gallery.module';
import { HealthModule } from './health/health.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { TenantApplicationsModule } from './tenant-applications/tenant-applications.module';
import { TenantEntity } from './tenants/tenants.entity';
import { UserEntity } from './users/users.entity';
import { TenantApplicationEntity } from './tenant-applications/tenant-application.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');
        const isSsl =
          config.get<string>('DB_SSL', 'false') === 'true' ||
          Boolean(databaseUrl);

        return {
          type: 'postgres' as const,
          ...(databaseUrl
            ? { url: databaseUrl }
            : {
                host: config.get<string>('DB_HOST', 'localhost'),
                port: config.get<number>('DB_PORT', 5432),
                username: config.get<string>('DB_USERNAME', 'postgres'),
                password: config.get<string>('DB_PASSWORD', 'postgres'),
                database: config.get<string>('DB_NAME', 'waas_platform_db'),
              }),
          ssl: isSsl ? { rejectUnauthorized: false } : false,
          schema: 'public',
          // Public schema entities are auto-synced in dev & initial prod; tenant entities are provisioned per-schema via TenantMigrationService
          entities: [TenantEntity, UserEntity, TenantApplicationEntity],
          synchronize:
            config.get<string>('NODE_ENV') === 'production'
              ? config.get<string>('DB_SYNCHRONIZE') === 'true'
              : config.get<string>('DB_SYNCHRONIZE', 'true') === 'true',
          extra: {
            max: config.get<number>('DB_POOL_SIZE', 25),
            idleTimeoutMillis: 30000,
            ...(isSsl ? { ssl: { rejectUnauthorized: false } } : {}),
          },
        };
      },
    }),
    TenancyModule,
    TenantsModule,
    TenantApplicationsModule,
    AuthModule,
    UsersModule,
    CategoryModule,
    ProductsModule,
    DiscountsModule,
    OrdersModule,
    OrderItemsModule,
    QuotesModule,
    LocationsModule,
    MenusModule,
    MenuProductsModule,
    ProductLocationsModule,
    StorefrontSettingsModule,
    CustomersModule,
    MediaModule,
    GalleryModule,
    HealthModule,
    DashboardModule,
    TasksModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .exclude(
        { path: 'tenants', method: RequestMethod.ALL },
        { path: 'tenants/{*path}', method: RequestMethod.ALL },
        { path: 'tenant-applications', method: RequestMethod.ALL },
        { path: 'tenant-applications/{*path}', method: RequestMethod.ALL },
        { path: 'auth', method: RequestMethod.ALL },
        { path: 'auth/{*path}', method: RequestMethod.ALL },
        { path: 'users', method: RequestMethod.ALL },
        { path: 'users/{*path}', method: RequestMethod.ALL },
        { path: 'health', method: RequestMethod.ALL },
        { path: 'health/{*path}', method: RequestMethod.ALL },
        { path: 'dashboard/platform', method: RequestMethod.ALL },
        { path: 'dashboard/platform/{*path}', method: RequestMethod.ALL },
        { path: 'docs', method: RequestMethod.ALL },
        { path: 'docs/{*path}', method: RequestMethod.ALL },
      )
      .forRoutes('{*path}');
  }
}
