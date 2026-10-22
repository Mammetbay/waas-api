import { ApiProperty } from '@nestjs/swagger';

export class StoreRevenueStatsDto {
  @ApiProperty({ example: 12500.5 })
  total: number;

  @ApiProperty({ example: 450.0 })
  today: number;

  @ApiProperty({ example: 3400.0 })
  thisMonth: number;
}

export class StoreOrderStatsDto {
  @ApiProperty({ example: 120 })
  total: number;

  @ApiProperty({ example: 8 })
  pending: number;

  @ApiProperty({ example: 105 })
  completed: number;

  @ApiProperty({ example: 7 })
  cancelled: number;

  @ApiProperty({ isArray: true })
  recentOrders: any[];
}

export class StoreCatalogStatsDto {
  @ApiProperty({ example: 45 })
  totalProducts: number;

  @ApiProperty({ example: 3 })
  lowStockCount: number;
}

export class StoreCustomerStatsDto {
  @ApiProperty({ example: 88 })
  totalCustomers: number;
}

export class StoreQuoteStatsDto {
  @ApiProperty({ example: 4 })
  pendingQuotes: number;

  @ApiProperty({ isArray: true })
  recentQuotes: any[];
}

export class StoreDashboardResponseDto {
  @ApiProperty()
  revenue: StoreRevenueStatsDto;

  @ApiProperty()
  orders: StoreOrderStatsDto;

  @ApiProperty()
  catalog: StoreCatalogStatsDto;

  @ApiProperty()
  customers: StoreCustomerStatsDto;

  @ApiProperty()
  quotes: StoreQuoteStatsDto;
}
