import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenRequestDto {
  @ApiProperty({ description: 'Valid refresh token returned during login/register' })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
