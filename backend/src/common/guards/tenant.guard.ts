import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const tenantId = req.headers['x-tenant-id'] || req.body?.tenantId || req.query?.tenantId;
    if (!tenantId) {
      throw new UnauthorizedException('Missing tenant id (x-tenant-id header)');
    }
    req.tenantId = tenantId;
    return true;
  }
}
