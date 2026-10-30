import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { UserEntity } from './users.entity';
import { UpdateUserRequestDto } from './dto/requests/update-user-request.dto';
import { UpdateUserRoleRequestDto } from './dto/requests/update-user-role-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { Status } from '../_common/enums/Status.enum';
import { IJwtPayload } from '../_common/interfaces/payload.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>,
  ) {}

  async findAll(): Promise<UserEntity[]> {
    return this.usersRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string): Promise<UserEntity> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return user;
  }

  async findUserForActor(actor: IJwtPayload, targetUserId: string): Promise<UserEntity> {
    const target = await this.findById(targetUserId);

    if (actor.role === UserRoles.SUPER_ADMIN) {
      return target;
    }

    if (actor.role === UserRoles.TENANT_ADMIN) {
      if (
        !actor.tenantSubdomain ||
        target.tenantSubdomain !== actor.tenantSubdomain ||
        target.role === UserRoles.SUPER_ADMIN
      ) {
        throw new ForbiddenException('Bu kullanıcıya erişim veya işlem yetkiniz yok.');
      }
      return target;
    }

    if (actor.sub !== target.id) {
      throw new ForbiddenException('Sadece kendi hesabınıza erişebilirsiniz.');
    }

    return target;
  }

  async findByEmailWithPassword(email: string): Promise<UserEntity | null> {
    return this.usersRepo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email })
      .getOne();
  }

  async findBySubdomain(tenantSubdomain: string): Promise<UserEntity[]> {
    return this.usersRepo.find({
      where: { tenantSubdomain },
      order: { createdAt: 'DESC' },
    });
  }

  async countSuperAdmins(): Promise<number> {
    return this.usersRepo.count({
      where: { role: UserRoles.SUPER_ADMIN, status: Status.ACTIVE },
    });
  }

  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    const user = this.usersRepo.create(data);
    return this.usersRepo.save(user);
  }

  async createWithPassword(
    data: {
      fullName: string;
      email: string;
      password: string;
      role: UserRoles;
      tenantSubdomain?: string;
    },
    manager?: EntityManager,
  ): Promise<UserEntity> {
    const repo = manager ? manager.getRepository(UserEntity) : this.usersRepo;
    const existing = await repo.findOne({ where: { email: data.email } });
    if (existing) {
      throw new BadRequestException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = repo.create({
      fullName: data.fullName,
      email: data.email,
      passwordHash,
      role: data.role,
      tenantSubdomain: data.tenantSubdomain,
    });
    return repo.save(user);
  }

  async findByIdWithRefreshToken(id: string): Promise<UserEntity | null> {
    return this.usersRepo
      .createQueryBuilder('u')
      .addSelect('u.refreshTokenHash')
      .where('u.id = :id', { id })
      .getOne();
  }

  async updateRefreshTokenHash(id: string, hash: string | null): Promise<void> {
    await this.usersRepo.update(id, { refreshTokenHash: hash });
  }

  async update(id: string, dto: UpdateUserRequestDto): Promise<UserEntity> {
    const user = await this.findById(id);
    if (dto.fullName !== undefined) user.fullName = dto.fullName;
    if (dto.tenantSubdomain !== undefined) {
      user.tenantSubdomain = dto.tenantSubdomain ? dto.tenantSubdomain.trim() : undefined;
    }
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.status !== undefined) {
      user.status = dto.status;
      if (dto.status === Status.PASSIVE) {
        user.refreshTokenHash = null;
      }
    }
    return this.usersRepo.save(user);
  }

  async resetStaffPassword(id: string, newPasswordPlain: string): Promise<void> {
    const passwordHash = await bcrypt.hash(newPasswordPlain, 10);
    await this.usersRepo.update(id, { passwordHash, refreshTokenHash: null });
  }

  async updateRole(id: string, dto: UpdateUserRoleRequestDto): Promise<UserEntity> {
    const user = await this.findById(id);
    user.role = dto.role;
    return this.usersRepo.save(user);
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.usersRepo.update(id, { passwordHash, refreshTokenHash: null });
  }

  async remove(id: string): Promise<{ id: string }> {
    const user = await this.findById(id);
    user.status = Status.PASSIVE;
    user.refreshTokenHash = null;
    await this.usersRepo.softRemove(user);
    return { id };
  }
}
