import { Controller, Post, Get, UploadedFiles, UseInterceptors, Req, UseGuards } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly docs: DocumentsService) {}

  @Post('upload')
  @UseGuards(TenantGuard)
  @UseInterceptors(FilesInterceptor('files'))
  async upload(@UploadedFiles() files: Express.Multer.File[], @Req() req: any) {
    const tenantId = req.tenantId;
    return this.docs.handleUpload(files, tenantId);
  }

  @Get('list')
  @UseGuards(TenantGuard)
  async list(@Req() req: any) {
    const tenantId = req.tenantId;
    return this.docs.listDocuments(tenantId);
  }
}
