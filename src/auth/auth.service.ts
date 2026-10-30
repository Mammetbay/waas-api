import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { LoginRequestDto } from './dto/requests/login-request.dto';
import { RegisterRequestDto } from './dto/requests/register-request.dto';
import { RefreshTokenRequestDto } from './dto/requests/refresh-token-request.dto';
import { ChangePasswordRequestDto } from './dto/requests/change-password-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { Status } from '../_common/enums/Status.enum';
import { IJwtPayload } from '../_common/interfaces/payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Registers a user. If a SUPER_ADMIN already exists, public registration is closed
   * to protect platform integrity; subsequent users must be created via Users module.
   */
  async register(dto: RegisterRequestDto) {
    const superAdminCount = await this.usersService.countSuperAdmins();
    if (superAdminCount > 0) {
      throw new ForbiddenException(
        'Platform is already initialized. New admin accounts must be created by an existing Super-Admin.',
      );
    }

    const user = await this.usersService.createWithPassword({
      fullName: dto.fullName,
      email: dto.email,
      password: dto.password,
      role: UserRoles.SUPER_ADMIN,
      tenantSubdomain: dto.tenantSubdomain,
    });

    return this.buildAuthTokensAndSaveHash(user);
  }

  async login(dto: LoginRequestDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user || user.status !== Status.ACTIVE) {
      throw new UnauthorizedException(ResponseMessages.UNAUTHORIZED);
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException(ResponseMessages.UNAUTHORIZED);
    }

    return this.buildAuthTokensAndSaveHash(user);
  }

  async refreshToken(dto: RefreshTokenRequestDto) {
    const refreshSecret =
      this.configService.get<string>('JWT_REFRESH_SECRET') ||
      (this.configService.get<string>('NODE_ENV') !== 'production'
        ? 'dev-fallback-refresh-secret-never-use-in-production'
        : (() => {
            throw new Error('FATAL: JWT_REFRESH_SECRET environment variable is missing in production!');
          })());

    let payload: IJwtPayload;
    try {
      payload = await this.jwtService.verifyAsync(dto.refreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.usersService.findByIdWithRefreshToken(payload.sub);
    if (!user || user.status !== Status.ACTIVE) {
      throw new UnauthorizedException(ResponseMessages.UNAUTHORIZED);
    }

    if (!user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    const isMatch = await bcrypt.compare(dto.refreshToken, user.refreshTokenHash);
    if (!isMatch) {
      // Mismatch or reused token: immediately revoke token family
      await this.usersService.updateRefreshTokenHash(user.id, null);
      throw new UnauthorizedException('Refresh token mismatch. Token revoked.');
    }

    // Rotate: issue new token pair and store new hash
    return this.buildAuthTokensAndSaveHash(user);
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshTokenHash(userId, null);
    return { success: true };
  }

  async getMe(userId: string) {
    return this.usersService.findById(userId);
  }

  async changePassword(userId: string, dto: ChangePasswordRequestDto) {
    const user = await this.usersService.findById(userId);
    const userWithPw = await this.usersService.findByEmailWithPassword(user.email);
    if (!userWithPw) {
      throw new UnauthorizedException(ResponseMessages.UNAUTHORIZED);
    }

    const match = await bcrypt.compare(dto.oldPassword, userWithPw.passwordHash);
    if (!match) {
      throw new BadRequestException('Current password does not match');
    }

    const newHash = await bcrypt.hash(dto.newPassword, 10);
    await this.usersService.updatePassword(userId, newHash);
    return { success: true };
  }

  private async buildAuthTokensAndSaveHash(user: { id: string; email: string; role: UserRoles; fullName: string; tenantSubdomain?: string }) {
    const tokens = this.buildAuthTokens(user);
    const hash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.usersService.updateRefreshTokenHash(user.id, hash);
    return tokens;
  }

  private buildAuthTokens(user: { id: string; email: string; role: UserRoles; fullName: string; tenantSubdomain?: string }) {
    const payload: IJwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantSubdomain: user.tenantSubdomain,
    };

    const accessSecret = this.configService.get<string>('JWT_ACCESS_SECRET') ||
      (this.configService.get<string>('NODE_ENV') !== 'production'
        ? 'dev-fallback-access-secret-never-use-in-production'
        : (() => {
            throw new Error('FATAL: JWT_ACCESS_SECRET environment variable is missing in production!');
          })());

    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET') ||
      (this.configService.get<string>('NODE_ENV') !== 'production'
        ? 'dev-fallback-refresh-secret-never-use-in-production'
        : (() => {
            throw new Error('FATAL: JWT_REFRESH_SECRET environment variable is missing in production!');
          })());
    const accessExpiresIn = this.configService.get<string>('JWT_ACCESS_EXPIRES_IN', '1d');
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d');

    return {
      accessToken: this.jwtService.sign(payload, {
        secret: accessSecret,
        expiresIn: accessExpiresIn as any,
      }),
      refreshToken: this.jwtService.sign(payload, {
        secret: refreshSecret,
        expiresIn: refreshExpiresIn as any,
      }),
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        tenantSubdomain: user.tenantSubdomain,
      },
    };
  }
}
