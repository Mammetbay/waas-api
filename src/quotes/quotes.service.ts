import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { QuoteEntity } from './quotes.entity';
import { CreateQuoteRequestDto } from './dto/requests/create-quote-request.dto';
import { ReplyQuoteRequestDto } from './dto/requests/reply-quote-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class QuotesService extends BaseTenantRepository<QuoteEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'quotes');
  }

  async createQuote(dto: CreateQuoteRequestDto) {
    return this.insertRow({
      product_id: dto.productId,
      customer_name: dto.customerName,
      customer_email: dto.customerEmail,
      customer_phone: dto.customerPhone,
      requested_dimensions: dto.requestedDimensions,
      custom_notes: dto.customNotes,
    });
  }

  async getById(id: string) {
    const item = await this.findById(id);
    if (!item) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return item;
  }

  async replyToQuote(id: string, dto: ReplyQuoteRequestDto) {
    const updated = await this.updateRow(id, {
      offered_price: dto.offeredPrice,
      admin_reply: dto.adminReply,
      status: dto.status,
    });
    if (!updated) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return updated;
  }
}
