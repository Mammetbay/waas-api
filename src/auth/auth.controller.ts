import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginRequestDto } from './dto/requests/login-request.dto';
import { RegisterRequestDto } from './dto/requests/register-request.dto';
import { RefreshTokenRequestDto } from './dto/requests/refresh-token-request.dto';
import { ChangePasswordRequestDto } from './dto/requests/change-password-request.dto';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { JwtAuthGuard } from '../_common/guard/jwt-auth.guard';
import { CurrentUser } from '../_common/decorators/current-user.decorator';
import { IJwtPayload } from '../_common/interfaces/payload.interface';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Bootstrap initial Super-Admin account (public only on first setup)' })
  async register(@Body() dto: RegisterRequestDto) {
    const data = await this.authService.register(dto);
    return BaseResponse.ok(data, ResponseMessages.CREATED);
  }

  @Post('login')
  @ApiOperation({ summary: 'Authenticate and receive JWT access & refresh tokens' })
  async login(@Body() dto: LoginRequestDto) {
    const data = await this.authService.login(dto);
    return BaseResponse.ok(data, ResponseMessages.SUCCESS);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Obtain new access token using a valid refresh token' })
  async refresh(@Body() dto: RefreshTokenRequestDto) {
    const data = await this.authService.refreshToken(dto);
    return BaseResponse.ok(data, ResponseMessages.SUCCESS);
  }

  @Post('logout')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Logout and revoke current refresh token' })
  async logout(@CurrentUser() user: IJwtPayload) {
    const result = await this.authService.logout(user.sub);
    return BaseResponse.ok(result, ResponseMessages.SUCCESS);
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current authenticated user profile' })
  async getMe(@CurrentUser() user: IJwtPayload) {
    const data = await this.authService.getMe(user.sub);
    return BaseResponse.ok(data);
  }

  @Post('change-password')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Change current user password' })
  async changePassword(
    @CurrentUser() user: IJwtPayload,
    @Body() dto: ChangePasswordRequestDto,
  ) {
    const result = await this.authService.changePassword(user.sub, dto);
    return BaseResponse.ok(result, ResponseMessages.UPDATED);
  }
}
