import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { IJwtPayload } from '../_common/interfaces/payload.interface';
import { Status } from '../_common/enums/Status.enum';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_ACCESS_SECRET') ||
        (configService.get<string>('NODE_ENV') !== 'production'
          ? 'dev-fallback-access-secret-never-use-in-production'
          : (() => {
              throw new Error('FATAL: JWT_ACCESS_SECRET environment variable is missing in production!');
            })()),
    });
  }

  async validate(payload: IJwtPayload) {
    const user = await this.usersService.findById(payload.sub);
    if (!user || user.status !== Status.ACTIVE) {
      throw new UnauthorizedException(ResponseMessages.UNAUTHORIZED);
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      tenantSubdomain: user.tenantSubdomain,
    };
  }
}
