import { SetMetadata } from '@nestjs/common';
import { AppModulesEnum } from '../enums/AppModules.enum';

export const REQUIRED_MODULES_KEY = 'required_tenant_modules';
export const RequireModule = (...modules: AppModulesEnum[]) =>
  SetMetadata(REQUIRED_MODULES_KEY, modules);
