import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { BillingService, CreateFromOrderDto } from './billing.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { InvoiceStatus } from './entities/invoice.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('billing')
@ApiBearerAuth()
@Controller('billing')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('from-order')
  @Roles('admin', 'recepcionista', 'doctor')
  async createFromOrder(@Body() dto: CreateFromOrderDto) {
    const data = await this.billingService.createFromOrder(dto);
    return { success: true, data };
  }

  @Get('cash-closing')
  @Roles('admin', 'doctor')
  async getCashClosing(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    // Honduras is UTC-6. Supabase stores timestamps in UTC.
    // A local order created at 20:33 local time is stored as 02:33 UTC next day.
    // So we shift the date window by +6 hours to search in UTC-equivalent range.
    const UTC_OFFSET_HOURS = 6;

    const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
    const start = new Date(startYear, startMonth - 1, startDay, 0, 0, 0, 0);
    start.setHours(start.getHours() + UTC_OFFSET_HOURS);

    const [endYear, endMonth, endDay] = endDate.split('-').map(Number);
    const end = new Date(endYear, endMonth - 1, endDay, 23, 59, 59, 999);
    end.setHours(end.getHours() + UTC_OFFSET_HOURS);

    const data = await this.billingService.getCashClosingSummary(start, end);
    return { success: true, data };
  }

  @Get(':id/pdf')
  @Roles('admin', 'recepcionista', 'doctor')
  async getPdf(@Param('id') id: string, @Res() res: Response) {
    const buffer = await this.billingService.generatePdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="factura-${id}.pdf"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Post()
  @Roles('admin', 'recepcionista', 'doctor')
  create(@Body() createInvoiceDto: CreateInvoiceDto) {
    return this.billingService.create(createInvoiceDto);
  }

  @Get()
  @Roles('admin', 'recepcionista', 'doctor')
  async findAll() {
    const data = await this.billingService.findAll();
    return { success: true, data };
  }

  @Get('status/:status')
  @Roles('admin', 'recepcionista', 'doctor')
  async findByStatus(@Param('status') status: InvoiceStatus) {
    const data = await this.billingService.findByStatus(status);
    return { success: true, data };
  }

  @Get('order/:orderId')
  @Roles('admin', 'recepcionista', 'doctor')
  async findByOrder(@Param('orderId') orderId: string) {
    const data = await this.billingService.findByOrder(orderId);
    return { success: true, data };
  }

  @Get(':id')
  @Roles('admin', 'recepcionista', 'doctor')
  async findOne(@Param('id') id: string) {
    const data = await this.billingService.findOne(id);
    return { success: true, data };
  }

  @Patch(':id')
  @Roles('admin', 'recepcionista', 'doctor')
  update(@Param('id') id: string, @Body() updateInvoiceDto: UpdateInvoiceDto) {
    return this.billingService.update(id, updateInvoiceDto);
  }

  @Patch(':id/pay')
  @Roles('admin', 'recepcionista', 'doctor')
  markAsPaid(@Param('id') id: string, @Body() body: { paymentMethod: string }) {
    return this.billingService.markAsPaid(id, body.paymentMethod);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.billingService.remove(id);
  }
}
