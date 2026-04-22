import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { ChatService } from './chat.service';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { ProviderFactory } from '../embeddings/providers/provider.factory';

class QueryDto {
  question: string;
}

@Controller('chat')
export class ChatController {
  constructor(
    private readonly chat: ChatService,
    private readonly providerFactory: ProviderFactory,
  ) {}

  @Get('providers')
  getAvailableProviders() {
    return this.providerFactory.getAvailableProviders();
  }

  @Post('query')
  @UseGuards(TenantGuard)
  async query(@Body() body: QueryDto, @Req() req: any) {
    const tenantId = req.tenantId;
    return this.chat.answer(body.question, tenantId);
  }
}
