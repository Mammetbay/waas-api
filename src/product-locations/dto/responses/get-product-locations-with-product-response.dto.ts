import { ApiProperty } from '@nestjs/swagger';

export class GetProductLocationsWithProductResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  productId: string;

  @ApiProperty()
  locationId: string;

  @ApiProperty()
  stockQuantity: number;
}
