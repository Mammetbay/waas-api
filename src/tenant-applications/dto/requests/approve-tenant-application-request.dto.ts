import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

export class ApproveTenantApplicationRequestDto {
  @ApiPropertyOptional({ example: 499.0, description: 'Monthly fee agreement for this tenant' })
  @IsNumber()
  @IsOptional()
  monthlyFee?: number;

  @ApiPropertyOptional({ example: 'InitialSecurePass123!', description: 'Optional custom initial admin password' })
  @IsString()
  @IsOptional()
  @MinLength(6)
  adminPassword?: string;

  @ApiPropertyOptional({ example: 'Approved after phone verification on 22 Oct.' })
  @IsString()
  @IsOptional()
  adminNotes?: string;
}
