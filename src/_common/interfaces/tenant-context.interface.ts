import { AppModulesEnum } from '../enums/AppModules.enum';
import { BusinessTypeEnum } from '../enums/BusinessType.enum';

export interface ITenantContext {
  tenantId: string;
  subdomain: string;
  schemaName: string;
  businessType: BusinessTypeEnum;
  activeModules: AppModulesEnum[];
}
