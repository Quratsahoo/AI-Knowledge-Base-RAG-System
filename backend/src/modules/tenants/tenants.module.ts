import { Module } from '@nestjs/common';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Module({
  providers: [TenantGuard],
  exports: [TenantGuard],
})
export class TenantsModule {}
