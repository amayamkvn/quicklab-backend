import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Invoice, InvoiceStatus, PaymentMethod } from './entities/invoice.entity';
import { Order, PaymentStatus } from '../orders/entities/order.entity';
import { OrderExam } from '../orders/entities/order-exam.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { PromotionsService } from '../promotions/promotions.service';
import { PatientsService } from '../patients/patients.service';
import PDFDocument = require('pdfkit');

import { IsIn, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateFromOrderDto {
  @IsUUID()
  orderId!: string;

  @IsString()
  @IsIn(['cash', 'card', 'transfer'])
  paymentMethod!: string;

  @Type(() => Number)
  @IsIn([50, 100])
  paymentPercent!: number;       // 50 or 100

  @IsOptional()
  @IsUUID()
  promotionId?: string;         // optional promotion
}

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(Invoice)
    private invoicesRepository: Repository<Invoice>,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderExam)
    private orderExamsRepository: Repository<OrderExam>,
    private promotionsService: PromotionsService,
    private patientsService: PatientsService,
  ) {}

  // ── Create invoice from order ──────────────────────────
  async createFromOrder(dto: CreateFromOrderDto): Promise<Invoice> {
    const order = await this.ordersRepository.findOne({
      where: { id: dto.orderId },
      relations: ['patient', 'orderExams', 'orderExams.examType'],
    });
    if (!order) throw new NotFoundException('Order not found');

    // Check if invoice already exists
    const existing = await this.invoicesRepository.findOne({ where: { orderId: dto.orderId } });
    if (existing && existing.status === InvoiceStatus.PAID) {
      throw new BadRequestException('Esta orden ya tiene una factura pagada al 100%');
    }

    const subtotal = Number(order.totalAmount);

    // Calculate discount:
    // - If a new promotionId is provided, recalculate from that promotion.
    // - Otherwise, reuse the discount already stored on the order (from a previous partial payment).
    let discountAmount = 0;
    if (dto.promotionId) {
      const calc = await this.promotionsService.calculateDiscount(dto.promotionId, subtotal);
      discountAmount = calc.discountCalculated;
    } else {
      // Preserve any discount already applied in a prior payment
      discountAmount = Number(order.discountAmount || 0);
    }

    const afterDiscount = subtotal - discountAmount;
    const taxRate = 0;
    const taxAmount = 0;
    const total = afterDiscount;

    // Ensure paymentPercent is a number (ValidationPipe whitelist may coerce to string)
    const paymentPercent = Number(dto.paymentPercent);

    // The paymentPercent indicates the target percentage of the total that should be paid
    const targetPaid = (paymentPercent / 100) * total;
    const previouslyPaid = Number(order.amountPaid || 0);

    // payingNow is the delta this transaction covers
    const payingNow = Math.max(0, targetPaid - previouslyPaid);
    const totalPaid = targetPaid;

    if (payingNow > 0) {
      if (dto.paymentMethod === 'cash') {
        order.cashAmount = Number(order.cashAmount || 0) + payingNow;
      } else if (dto.paymentMethod === 'card') {
        order.cardAmount = Number(order.cardAmount || 0) + payingNow;
      } else if (dto.paymentMethod === 'transfer') {
        order.transferAmount = Number(order.transferAmount || 0) + payingNow;
      }
    }

    // Determine payment status
    let paymentStatus: PaymentStatus;
    let invoiceStatus: InvoiceStatus;
    if (totalPaid >= total) {
      paymentStatus = PaymentStatus.PAID;
      invoiceStatus = InvoiceStatus.PAID;
    } else {
      paymentStatus = PaymentStatus.PARTIAL;
      invoiceStatus = InvoiceStatus.PENDING;
    }

    // Update order — only update discountAmount if it actually changed
    order.paymentStatus = paymentStatus;
    order.amountPaid = totalPaid;
    order.discountAmount = discountAmount;
    if (dto.promotionId) {
      order.promotionId = dto.promotionId;
    }
    await this.ordersRepository.save(order);

    if (existing) {
      // Update existing invoice (set order relation to prevent TypeORM from nulling orderId)
      existing.order = { id: dto.orderId } as any;
      existing.subtotal = subtotal;
      existing.discount = discountAmount;
      existing.taxRate = taxRate;
      existing.taxAmount = taxAmount;
      existing.total = total;
      existing.status = invoiceStatus;
      existing.paymentMethod = dto.paymentMethod as PaymentMethod;
      if (invoiceStatus === InvoiceStatus.PAID) {
        existing.paidAt = new Date();
      }
      return this.invoicesRepository.save(existing);
    }

    // Create new invoice
    const invoiceNumber = await this.generateInvoiceNumber();
    const invoice = this.invoicesRepository.create({
      invoiceNumber,
      orderId: dto.orderId,          // explicit column value
      order: { id: dto.orderId } as any, // relation reference so TypeORM doesn't zero-out the FK
      subtotal,
      discount: discountAmount,
      taxRate,
      taxAmount,
      total,
      status: invoiceStatus,
      paymentMethod: dto.paymentMethod as PaymentMethod,
      paidAt: invoiceStatus === InvoiceStatus.PAID ? new Date() : undefined,
    });

    return this.invoicesRepository.save(invoice);
  }

  // ── PDF generation ─────────────────────────────────────
  async generatePdf(invoiceId: string): Promise<Buffer> {
    const invoice = await this.invoicesRepository.findOne({
      where: { id: invoiceId },
      relations: ['order', 'order.patient', 'order.orderExams', 'order.orderExams.examType'],
    });
    if (!invoice) throw new NotFoundException('Invoice not found');

    const order = invoice.order;
    const patient = order.patient;

    // Calculate age
    const today = new Date();
    const birthDate = new Date(patient.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;

    return new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: 'LETTER', margin: 50 });
      const buffers: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // ── Header ────────────────────────────────────────
      doc.fontSize(20).font('Helvetica-Bold').text('Comprobante de pago parcial', { align: 'center' });
      doc.moveDown(0.3);
      doc.fontSize(10).font('Helvetica').text(`N° Comprobante: ${invoice.invoiceNumber}`, { align: 'center' });
      doc.text(`Fecha: ${new Date(invoice.createdAt).toLocaleDateString('es-ES')}`, { align: 'center' });
      doc.moveDown(1);

      // ── Divider ───────────────────────────────────────
      doc.moveTo(50, doc.y).lineTo(562, doc.y).stroke('#cccccc');
      doc.moveDown(0.6);

      // ── Patient info ──────────────────────────────────
      doc.fontSize(12).font('Helvetica-Bold').text('Datos del Paciente');
      doc.moveDown(0.3);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Nombre: ${patient.firstName} ${patient.lastName}`);
      doc.text(`Documento: ${patient.documentNumber}`);
      doc.text(`Edad: ${age} años`);
      doc.text(`Teléfono: ${patient.phone || 'N/A'}`);
      doc.moveDown(0.8);

      // ── Order info ────────────────────────────────────
      doc.fontSize(12).font('Helvetica-Bold').text('Detalle de la Orden');
      doc.moveDown(0.3);
      doc.fontSize(10).font('Helvetica');
      doc.text(`N° Orden: ${order.orderNumber}`);
      doc.moveDown(0.6);

      // ── Exams table ───────────────────────────────────
      const tableTop = doc.y;
      const col1 = 50;
      const col2 = 150;
      const col3 = 430;

      // Header row
      doc.font('Helvetica-Bold');
      doc.text('Código', col1, tableTop);
      doc.text('Examen', col2, tableTop);
      doc.text('Precio', col3, tableTop, { width: 100, align: 'right' });
      doc.moveTo(50, tableTop + 15).lineTo(562, tableTop + 15).stroke('#cccccc');

      // Data rows
      let y = tableTop + 22;
      doc.font('Helvetica');
      for (const oe of order.orderExams || []) {
        doc.text(oe.examType?.code || '—', col1, y);
        doc.text(oe.examType?.name || '—', col2, y);
        doc.text(`$${Number(oe.price).toFixed(2)}`, col3, y, { width: 100, align: 'right' });
        y += 18;
      }
      doc.moveTo(50, y).lineTo(562, y).stroke('#cccccc');
      y += 8;

      // Totals
      doc.font('Helvetica-Bold');
      doc.text('Subtotal:', col2, y, { width: 280, align: 'right' });
      doc.text(`$${Number(invoice.subtotal).toFixed(2)}`, col3, y, { width: 100, align: 'right' });
      y += 18;

      if (Number(invoice.discount) > 0) {
        doc.font('Helvetica').fillColor('#dc2626');
        doc.text('Descuento:', col2, y, { width: 280, align: 'right' });
        doc.text(`-$${Number(invoice.discount).toFixed(2)}`, col3, y, { width: 100, align: 'right' });
        y += 18;
        doc.fillColor('#000000');
      }

      doc.font('Helvetica-Bold').fontSize(12);
      doc.text('TOTAL:', col2, y, { width: 280, align: 'right' });
      doc.text(`$${Number(invoice.total).toFixed(2)}`, col3, y, { width: 100, align: 'right' });
      y += 25;

      // ── Payment info ──────────────────────────────────
      doc.fontSize(10).font('Helvetica');
      doc.text(`Estado: ${invoice.status === InvoiceStatus.PAID ? 'PAGADA' : 'PENDIENTE'}`, 50, y);
      y += 15;
      const methodMap: Record<string, string> = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia' };
      doc.text(`Método de pago: ${methodMap[invoice.paymentMethod] || invoice.paymentMethod || 'N/A'}`, 50, y);

      doc.end();
    });
  }

  // ── Cash Closing Summary ───────────────────────────────
  async getCashClosingSummary(startDate: Date, endDate: Date): Promise<any> {
    // 1. Orders in the period
    const periodOrders = await this.ordersRepository.find({
      where: { createdAt: Between(startDate, endDate) },
      relations: ['patient'],
      order: { createdAt: 'DESC' },
    });

    const totalOrders = periodOrders.length;
    const totalSales = periodOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const totalCollected = periodOrders.reduce((sum, o) => sum + Number(o.amountPaid), 0);
    const totalDiscount = periodOrders.reduce((sum, o) => sum + Number(o.discountAmount), 0);

    // Orders detail for the table
    const orders = periodOrders.map(o => ({
      orderNumber: o.orderNumber,
      patientName: `${o.patient?.firstName || ''} ${o.patient?.lastName || ''}`.trim(),
      totalAmount: Number(o.totalAmount),
      discountAmount: Number(o.discountAmount),
      amountPaid: Number(o.amountPaid),
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt,
    }));

    // 2. Payment method breakdown from the orders in the period
    let cashTotal = 0;
    let cardTotal = 0;
    let transferTotal = 0;
    for (const o of periodOrders) {
      cashTotal += Number(o.cashAmount || 0);
      cardTotal += Number(o.cardAmount || 0);
      transferTotal += Number(o.transferAmount || 0);
    }

    // 3. Global debtors (not filtered by period — accumulated debt)
    const debtorOrders = await this.ordersRepository.find({
      where: { paymentStatus: In([PaymentStatus.UNPAID, PaymentStatus.PARTIAL]) },
      relations: ['patient'],
      order: { createdAt: 'DESC' },
    });

    const debtors = debtorOrders.map(o => ({
      patientName: `${o.patient?.firstName || ''} ${o.patient?.lastName || ''}`.trim(),
      orderNumber: o.orderNumber,
      totalAmount: Number(o.totalAmount),
      discountAmount: Number(o.discountAmount),
      amountPaid: Number(o.amountPaid),
      balance: Number(o.totalAmount) - Number(o.discountAmount) - Number(o.amountPaid),
      createdAt: o.createdAt,
    }));

    const totalDebt = debtors.reduce((sum, d) => sum + d.balance, 0);
    const debtorCount = debtors.length;

    return {
      totalOrders,
      totalSales,
      totalCollected,
      totalDiscount,
      totalDebt,
      debtorCount,
      cashTotal,
      cardTotal,
      transferTotal,
      debtors,
      orders,
    };
  }

  // ── Existing CRUD methods ──────────────────────────────
  async create(createInvoiceDto: CreateInvoiceDto): Promise<Invoice> {
    const invoiceNumber = await this.generateInvoiceNumber();
    const invoice = this.invoicesRepository.create({
      ...createInvoiceDto,
      invoiceNumber,
    });
    return this.invoicesRepository.save(invoice);
  }

  async findAll(): Promise<Invoice[]> {
    return this.invoicesRepository.find({
      relations: ['order', 'order.patient'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Invoice> {
    const invoice = await this.invoicesRepository.findOne({
      where: { id },
      relations: ['order', 'order.patient', 'order.orderExams', 'order.orderExams.examType'],
    });
    if (!invoice) throw new NotFoundException('Invoice not found');
    return invoice;
  }

  async findByOrder(orderId: string): Promise<Invoice[]> {
    return this.invoicesRepository.find({
      where: { orderId },
      relations: ['order', 'order.patient'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByStatus(status: InvoiceStatus): Promise<Invoice[]> {
    return this.invoicesRepository.find({
      where: { status },
      relations: ['order', 'order.patient'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateInvoiceDto: UpdateInvoiceDto): Promise<Invoice> {
    const invoice = await this.findOne(id);
    if (updateInvoiceDto.status === InvoiceStatus.PAID && !invoice.paidAt) {
      updateInvoiceDto.paidAt = new Date();
    }
    Object.assign(invoice, updateInvoiceDto);
    return this.invoicesRepository.save(invoice);
  }

  async remove(id: string): Promise<void> {
    const invoice = await this.findOne(id);
    await this.invoicesRepository.remove(invoice);
  }

  async markAsPaid(id: string, paymentMethod: string): Promise<Invoice> {
    const invoice = await this.findOne(id);
    invoice.status = InvoiceStatus.PAID;
    invoice.paymentMethod = paymentMethod as any;
    invoice.paidAt = new Date();
    return this.invoicesRepository.save(invoice);
  }

  private async generateInvoiceNumber(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const prefix = `INV-${year}${month}${day}-`;

    const lastInvoice = await this.invoicesRepository
      .createQueryBuilder('invoice')
      .where('invoice.invoiceNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('invoice.invoiceNumber', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastInvoice) {
      const lastSequence = parseInt(lastInvoice.invoiceNumber.split('-')[2]);
      sequence = lastSequence + 1;
    }

    return `${prefix}${String(sequence).padStart(4, '0')}`;
  }
}
