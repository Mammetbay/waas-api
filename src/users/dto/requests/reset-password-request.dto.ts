import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ResetPasswordRequestDto {
  @ApiProperty({ example: 'NewStaffPassword123!', description: 'New password for the target staff user' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  newPassword: string;
}
