import { ApiProperty } from '@nestjs/swagger';

export class PlatformTenantsStatsDto {
  @ApiProperty({ example: 35 })
  total: number;

  @ApiProperty({ example: 30 })
  active: number;

  @ApiProperty({ example: 4 })
  passive: number;

  @ApiProperty({ example: 1 })
  suspended: number;

  @ApiProperty({ example: { ECOMMERCE_STORE: 20, ART_PORTFOLIO: 8, SALON_SERVICE: 4, RESTAURANT_MENU: 3 } })
  byBusinessType: Record<string, number>;

  @ApiProperty({ isArray: true })
  recentTenants: any[];
}

export class PlatformRevenueStatsDto {
  @ApiProperty({ example: 14700.0, description: 'Sum of monthly fees from active tenant stores' })
  monthlyRecurringRevenue: number;
}

export class PlatformUsersStatsDto {
  @ApiProperty({ example: 40 })
  totalUsers: number;

  @ApiProperty({ example: 2 })
  superAdmins: number;

  @ApiProperty({ example: 38 })
  tenantAdmins: number;
}

export class PlatformDashboardResponseDto {
  @ApiProperty()
  tenants: PlatformTenantsStatsDto;

  @ApiProperty()
  revenue: PlatformRevenueStatsDto;

  @ApiProperty()
  users: PlatformUsersStatsDto;
}
