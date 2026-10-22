import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { StoreDashboardResponseDto } from './dto/responses/store-dashboard-response.dto';
import { PlatformDashboardResponseDto } from './dto/responses/platform-dashboard-response.dto';

@Injectable()
export class DashboardService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly tenantContext: TenantContextService,
  ) {}

  /**
   * Consolidated operational metrics and statistics for the active tenant's storefront.
   */
  async getStoreDashboard(): Promise<StoreDashboardResponseDto> {
    const schema = this.tenantContext.getSchemaName();
    if (!schema || !/^[a-z0-9_]+$/.test(schema)) {
      throw new BadRequestException(ResponseMessages.TENANT_CONTEXT_MISSING);
    }

    return this.dataSource.transaction(async (manager) => {
      await manager.query(`SET LOCAL search_path TO "${schema}", public`);

      // 1. Order & Revenue metrics
      const orderStats = await manager.query(`
        SELECT
          COALESCE(SUM(CASE WHEN status != 'CANCELLED' THEN total_amount ELSE 0 END), 0) AS total_revenue,
          COALESCE(SUM(CASE WHEN status != 'CANCELLED' AND created_at >= CURRENT_DATE THEN total_amount ELSE 0 END), 0) AS today_revenue,
          COALESCE(SUM(CASE WHEN status != 'CANCELLED' AND created_at >= DATE_TRUNC('month', CURRENT_DATE) THEN total_amount ELSE 0 END), 0) AS month_revenue,
          COUNT(*) AS total_orders,
          COUNT(CASE WHEN status = 'PENDING' THEN 1 END) AS pending_orders,
          COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) AS completed_orders,
          COUNT(CASE WHEN status = 'CANCELLED' THEN 1 END) AS cancelled_orders
        FROM "${schema}"."orders"
        WHERE deleted_at IS NULL
      `);

      const recentOrders = await manager.query(`
        SELECT id, customer_name, customer_phone, total_amount, status, created_at
        FROM "${schema}"."orders"
        WHERE deleted_at IS NULL
        ORDER BY created_at DESC
        LIMIT 5
      `);

      // 2. Catalog & Inventory metrics
      const catalogStats = await manager.query(`
        SELECT
          COUNT(*) AS total_products,
          COUNT(CASE WHEN stock <= 5 THEN 1 END) AS low_stock_count
        FROM "${schema}"."products"
        WHERE deleted_at IS NULL AND status = 'ACTIVE'
      `);

      // 3. Customer metrics
      const customerStats = await manager.query(`
        SELECT COUNT(*) AS total_customers
        FROM "${schema}"."customers"
        WHERE deleted_at IS NULL
      `);

      // 4. Custom quote requests metrics
      const quoteStats = await manager.query(`
        SELECT
          COUNT(CASE WHEN status = 'PENDING' THEN 1 END) AS pending_quotes
        FROM "${schema}"."quotes"
        WHERE deleted_at IS NULL
      `);

      const recentQuotes = await manager.query(`
        SELECT id, customer_name, customer_email, requested_dimensions, status, created_at
        FROM "${schema}"."quotes"
        WHERE deleted_at IS NULL
        ORDER BY created_at DESC
        LIMIT 5
      `);

      const os = orderStats[0] || {};
      const cs = catalogStats[0] || {};
      const cust = customerStats[0] || {};
      const qs = quoteStats[0] || {};

      return {
        revenue: {
          total: parseFloat(os.total_revenue || '0'),
          today: parseFloat(os.today_revenue || '0'),
          thisMonth: parseFloat(os.month_revenue || '0'),
        },
        orders: {
          total: parseInt(os.total_orders || '0', 10),
          pending: parseInt(os.pending_orders || '0', 10),
          completed: parseInt(os.completed_orders || '0', 10),
          cancelled: parseInt(os.cancelled_orders || '0', 10),
          recentOrders,
        },
        catalog: {
          totalProducts: parseInt(cs.total_products || '0', 10),
          lowStockCount: parseInt(cs.low_stock_count || '0', 10),
        },
        customers: {
          totalCustomers: parseInt(cust.total_customers || '0', 10),
        },
        quotes: {
          pendingQuotes: parseInt(qs.pending_quotes || '0', 10),
          recentQuotes,
        },
      };
    });
  }

  /**
   * Platform-level high-altitude overview and SaaS KPIs for Super-Admins.
   */
  async getPlatformDashboard(): Promise<PlatformDashboardResponseDto> {
    // 1. Tenants aggregation
    const tenantAgg = await this.dataSource.query(`
      SELECT
        COUNT(*) AS total_tenants,
        COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) AS active_tenants,
        COUNT(CASE WHEN status = 'PASSIVE' THEN 1 END) AS passive_tenants,
        COUNT(CASE WHEN status = 'SUSPENDED' THEN 1 END) AS suspended_tenants,
        COALESCE(SUM(CASE WHEN status = 'ACTIVE' THEN monthly_fee ELSE 0 END), 0) AS mrr
      FROM public.tenants
      WHERE deleted_at IS NULL
    `);

    // 2. Tenants grouped by business type
    const byTypeRows = await this.dataSource.query(`
      SELECT business_type, COUNT(*) AS count
      FROM public.tenants
      WHERE deleted_at IS NULL
      GROUP BY business_type
    `);

    const byBusinessType: Record<string, number> = {};
    for (const r of byTypeRows) {
      byBusinessType[r.business_type] = parseInt(r.count, 10);
    }

    // 3. Recently onboarded stores
    const recentTenants = await this.dataSource.query(`
      SELECT id, business_name, subdomain, business_type, monthly_fee, status, created_at
      FROM public.tenants
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT 5
    `);

    // 4. Platform users breakdown
    const userAgg = await this.dataSource.query(`
      SELECT
        COUNT(*) AS total_users,
        COUNT(CASE WHEN role = 'SUPER_ADMIN' THEN 1 END) AS super_admins,
        COUNT(CASE WHEN role = 'TENANT_ADMIN' THEN 1 END) AS tenant_admins
      FROM public.users
      WHERE deleted_at IS NULL
    `);

    const ta = tenantAgg[0] || {};
    const ua = userAgg[0] || {};

    return {
      tenants: {
        total: parseInt(ta.total_tenants || '0', 10),
        active: parseInt(ta.active_tenants || '0', 10),
        passive: parseInt(ta.passive_tenants || '0', 10),
        suspended: parseInt(ta.suspended_tenants || '0', 10),
        byBusinessType,
        recentTenants,
      },
      revenue: {
        monthlyRecurringRevenue: parseFloat(ta.mrr || '0'),
      },
      users: {
        totalUsers: parseInt(ua.total_users || '0', 10),
        superAdmins: parseInt(ua.super_admins || '0', 10),
        tenantAdmins: parseInt(ua.tenant_admins || '0', 10),
      },
    };
  }
}
