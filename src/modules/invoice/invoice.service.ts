import mongoose from 'mongoose';
import { InvoiceStatus } from '../../common/types/enums';
import { Invoice } from '../../models/invoice.model';
import { Client } from '../../models/client.model';
import { Business } from '../../models/business.model';
import { InvoiceTemplate } from '../../models/template.model';
import { CreateInvoiceDto, UpdateInvoiceDto, UpdateInvoiceStatusDto, InvoiceQueryDto, SalesCheckoutDto } from './invoice.schema';
import { InvoiceCalculator } from './invoice.calculator';
import { NotFoundError, ConflictError } from '../../common/errors/app.error';

const isValidObjectId = (str: string): boolean => {
  return mongoose.Types.ObjectId.isValid(str);
};

export class InvoiceService {
  private static async getNextInvoiceNumber(businessId: string): Promise<string> {
    const business = await Business.findByIdAndUpdate(
      businessId,
      { $inc: { currentInvoiceNumber: 1 } },
      { new: false }
    );

    if (!business) {
      throw new NotFoundError('Business workspace not found');
    }

    const { invoicePrefix, currentInvoiceNumber } = business;
    return `${invoicePrefix}${String(currentInvoiceNumber).padStart(6, '0')}`;
  }

  static async createInvoice(businessId: string, dto: CreateInvoiceDto) {
    const client = await Client.findOne({ _id: dto.clientId, businessId, isDeleted: false });

    if (!client) {
      throw new NotFoundError('Client not found or does not belong to this business');
    }

    let invoiceNumber: string;
    if (dto.invoiceNumberType === 'custom' && dto.customInvoiceNumber) {
      const existing = await Invoice.findOne({ businessId, invoiceNumber: dto.customInvoiceNumber });
      if (existing) {
        throw new ConflictError(`Invoice number '${dto.customInvoiceNumber}' already exists for this business`);
      }
      invoiceNumber = dto.customInvoiceNumber;
    } else {
      invoiceNumber = await this.getNextInvoiceNumber(businessId);
    }

    const calc = InvoiceCalculator.calculate(dto.items as any, dto.shipping, dto.adjustment, dto.paidAmount, dto.vatEnabled);

    const invoice = await Invoice.create({
      businessId,
      clientId: dto.clientId,
      invoiceNumber,
      status: dto.status || InvoiceStatus.DRAFT,
      issueDate: new Date(dto.issueDate),
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      currency: dto.currency || 'BDT',
      vatEnabled: dto.vatEnabled !== undefined ? dto.vatEnabled : true,
      subtotal: calc.subtotal,
      discountTotal: calc.discountTotal,
      taxTotal: calc.taxTotal,
      shipping: calc.shipping,
      adjustment: calc.adjustment,
      grandTotal: calc.grandTotal,
      paidAmount: calc.paidAmount,
      dueAmount: calc.dueAmount,
      notes: dto.notes,
      terms: dto.terms,
      bankName: dto.bankName,
      accountName: dto.accountName,
      accountNumber: dto.accountNumber,
      branchName: dto.branchName,
      routingNumber: dto.routingNumber,
      bkashMerchant: dto.bkashMerchant,
      nagadMerchant: dto.nagadMerchant,
      transactionId: dto.transactionId,
      billedBy: (dto as any).billedBy,
      showBankDetails: (dto as any).showBankDetails !== undefined ? (dto as any).showBankDetails : true,
      showBIN: (dto as any).showBIN !== undefined ? (dto as any).showBIN : true,
      showTIN: (dto as any).showTIN !== undefined ? (dto as any).showTIN : true,
      items: calc.items,
    });

    return this.getInvoiceById(businessId, invoice.id);
  }

  static async createSalesCheckout(businessId: string, dto: SalesCheckoutDto) {
    const incomingShopName = (dto as any).shopName || (dto as any).companyName;
    const incomingShopPhone = (dto as any).shopPhone || (dto as any).phone;
    const incomingShopAddress = (dto as any).shopAddress || (dto as any).address;
    const incomingShopCity = (dto as any).shopCity || (dto as any).city;

    if (incomingShopName || incomingShopPhone || incomingShopAddress || incomingShopCity) {
      await Business.findByIdAndUpdate(businessId, {
        ...(incomingShopName ? { companyName: String(incomingShopName).trim() } : {}),
        ...(incomingShopPhone ? { phone: String(incomingShopPhone).trim() } : {}),
        ...(incomingShopAddress ? { address: String(incomingShopAddress).trim() } : {}),
        ...(incomingShopCity ? { city: String(incomingShopCity).trim() } : {}),
      });
    }

    let clientId: string;
    const targetName = dto.customerName || (dto.customerPhone ? `Customer (${dto.customerPhone})` : 'Walk-in Customer');
    const targetPhone = dto.customerPhone || undefined;

    if (dto.customerId && isValidObjectId(dto.customerId)) {
      let client = await Client.findOne({ _id: dto.customerId, businessId, isDeleted: false });
      if (client) {
        clientId = client.id;
        if (dto.customerName || dto.customerPhone) {
          await Client.findByIdAndUpdate(client.id, {
            name: dto.customerName || client.name,
            phone: dto.customerPhone || client.phone,
          });
        }
      } else {
        const newClient = await Client.create({
          businessId,
          name: targetName,
          phone: targetPhone,
          email: targetPhone ? `${targetPhone}@pos.local` : 'customer@pos.local',
          city: 'Dhaka',
          country: 'Bangladesh',
          address: 'Store Customer',
        });
        clientId = newClient.id;
      }
    } else if (dto.customerName || dto.customerPhone) {
      const orFilter: any[] = [];
      if (dto.customerPhone) orFilter.push({ phone: dto.customerPhone });
      orFilter.push({ name: targetName });

      let client = await Client.findOne({
        businessId,
        isDeleted: false,
        $or: orFilter,
      });

      if (!client) {
        client = await Client.create({
          businessId,
          name: targetName,
          phone: targetPhone,
          email: targetPhone ? `${targetPhone}@pos.local` : 'customer@pos.local',
          city: 'Dhaka',
          country: 'Bangladesh',
          address: 'Store Customer',
        });
      }
      clientId = client.id;
    } else {
      let walkinClient = await Client.findOne({ businessId, email: 'walkin@pos.local', isDeleted: false });
      if (!walkinClient) {
        walkinClient = await Client.create({
          businessId,
          name: 'Walk-in Customer',
          email: 'walkin@pos.local',
          city: 'Dhaka',
          country: 'Bangladesh',
          address: 'Walk-in Store',
        });
      }
      clientId = walkinClient.id;
    }

    let invoiceNumber: string;
    if (dto.invoiceNumber) {
      const existing = await Invoice.findOne({ businessId, invoiceNumber: dto.invoiceNumber });
      if (existing) {
        return this.getInvoiceById(businessId, existing.id);
      }
      invoiceNumber = dto.invoiceNumber;
    } else {
      invoiceNumber = await this.getNextInvoiceNumber(businessId);
    }

    let subTotalNum = 0;
    let totalItemDiscountNum = 0;

    const rawItems = dto.items.map((item) => {
      const qty = Number(item.quantity);
      const price = Number(item.unitPrice);
      const itemDisc = Number(item.discountValue || 0) * qty;
      const lineSubtotal = qty * price;

      subTotalNum += lineSubtotal;
      totalItemDiscountNum += itemDisc;

      let description = item.productName || `Product (${item.productId})`;
      if (item.serials && item.serials.length > 0) {
        description += ` [SN: ${item.serials.join(', ')}]`;
      }

      return {
        description,
        qty,
        price,
        itemDisc,
        lineSubtotal,
      };
    });

    let overallDiscountNum = 0;
    const discountVal = Number(dto.discountValue || 0);
    if (dto.discountType === 'PERCENTAGE') {
      overallDiscountNum = (subTotalNum * discountVal) / 100;
    } else if (dto.discountType === 'FLAT') {
      overallDiscountNum = discountVal;
    }

    const preparedItems = rawItems.map((it) => {
      let disc = it.itemDisc;
      if (disc === 0 && overallDiscountNum > 0 && subTotalNum > 0) {
        disc = (it.lineSubtotal / subTotalNum) * overallDiscountNum;
      }
      const lineTotal = Math.max(0, it.lineSubtotal - disc);

      return {
        description: it.description,
        quantity: Number(it.qty.toFixed(2)),
        unitPrice: Number(it.price.toFixed(2)),
        discount: Number(disc.toFixed(2)),
        tax: 0,
        total: Number(lineTotal.toFixed(2)),
      };
    });

    const taxableAmount = Math.max(0, subTotalNum - overallDiscountNum);
    const taxRateNum = Number(dto.taxRate || 0);
    const taxAmountNum = (taxableAmount * taxRateNum) / 100;

    const grandTotalNum = taxableAmount + taxAmountNum;
    const paidAmountNum = Number(dto.paidAmount || 0);
    const dueAmountNum = Math.max(0, grandTotalNum - paidAmountNum);

    let status: InvoiceStatus = InvoiceStatus.SENT;
    if (dueAmountNum <= 0) {
      status = InvoiceStatus.PAID;
    } else if (paidAmountNum > 0) {
      status = InvoiceStatus.PARTIALLY_PAID;
    }

    const issueDate = new Date();
    const dueDate = dto.promiseDate ? new Date(dto.promiseDate) : issueDate;

    const invoice = await Invoice.create({
      businessId,
      clientId,
      invoiceNumber,
      status,
      issueDate,
      dueDate,
      currency: dto.currency || 'BDT',
      subtotal: Number(subTotalNum.toFixed(2)),
      discountTotal: Number((overallDiscountNum + totalItemDiscountNum).toFixed(2)),
      taxTotal: Number(taxAmountNum.toFixed(2)),
      shipping: 0,
      adjustment: 0,
      grandTotal: Number(grandTotalNum.toFixed(2)),
      paidAmount: Number(paidAmountNum.toFixed(2)),
      dueAmount: Number(dueAmountNum.toFixed(2)),
      notes: (dto as any).notes
        ? (dto as any).notes
        : dto.payments && dto.payments.length > 0
        ? `Payment Received: ${dto.payments.map((p) => `৳${Number(p.amount || 0).toLocaleString('en-US')} (${p.paymentMethod})`).join(', ')}. Thank you for your business!`
        : paidAmountNum > 0
        ? `Payment Received: ৳${paidAmountNum.toLocaleString('en-US')}. Thank you for your business!`
        : 'Thank you for shopping with us!',
      items: preparedItems,
    });

    return this.getInvoiceById(businessId, invoice.id);
  }

  static async getInvoices(businessId: string, query: InvoiceQueryDto) {
    const { page = 1, limit = 10, search, status, clientId, startDate, endDate, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const skip = (page - 1) * limit;

    const filter: any = { businessId };

    if (status) filter.status = status;
    if (clientId) filter.clientId = clientId;

    if (startDate || endDate) {
      filter.issueDate = {};
      if (startDate) filter.issueDate.$gte = new Date(startDate);
      if (endDate) filter.issueDate.$lte = new Date(endDate);
    }

    if (search) {
      const matchedClients = await Client.find({
        businessId,
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } },
        ],
      }).select('_id');

      const matchedClientIds = matchedClients.map((c) => c._id);

      filter.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { clientId: { $in: matchedClientIds } },
      ];
    }

    const sortOption: any = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const [invoiceDocs, total] = await Promise.all([
      Invoice.find(filter).sort(sortOption).skip(skip).limit(limit),
      Invoice.countDocuments(filter),
    ]);

    const invoices = await Promise.all(
      invoiceDocs.map(async (doc) => {
        const clientDoc = await Client.findById(doc.clientId).select('id name company email');
        const json = doc.toJSON();
        return {
          ...json,
          client: clientDoc ? clientDoc.toJSON() : null,
          _count: {
            items: doc.items ? doc.items.length : 0,
          },
        };
      })
    );

    const totalPages = Math.ceil(total / limit);

    return {
      invoices,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  static async getInvoiceById(businessId: string, invoiceId: string) {
    let filter: any;
    if (isValidObjectId(invoiceId)) {
      filter = { _id: invoiceId };
    } else {
      filter = { invoiceNumber: invoiceId };
    }

    if (businessId) {
      filter.businessId = businessId;
    }

    const invoiceDoc = await Invoice.findOne(filter);

    if (!invoiceDoc) {
      throw new NotFoundError('Invoice not found');
    }

    const [clientDoc, businessDoc] = await Promise.all([
      Client.findById(invoiceDoc.clientId),
      Business.findById(invoiceDoc.businessId),
    ]);

    let templateDoc = null;
    if (businessDoc) {
      templateDoc = await InvoiceTemplate.findOne({ businessId: businessDoc.id });
    }

    const json = invoiceDoc.toJSON();

    return {
      ...json,
      client: clientDoc ? clientDoc.toJSON() : null,
      business: businessDoc
        ? {
            ...businessDoc.toJSON(),
            template: templateDoc ? templateDoc.toJSON() : null,
          }
        : null,
    };
  }

  static async updateInvoice(businessId: string, invoiceId: string, dto: UpdateInvoiceDto) {
    const existing = await this.getInvoiceById(businessId, invoiceId);

    let rawItems: Array<{ description: string; quantity: number; unitPrice: number; discount?: number; tax?: number }> = [];

    if (dto.items && dto.items.length > 0) {
      rawItems = dto.items as any;
    } else {
      rawItems = (existing.items || []).map((i: any) => ({
        description: i.description,
        quantity: Number(i.quantity),
        unitPrice: Number(i.unitPrice),
        discount: Number(i.discount),
        tax: Number(i.tax),
      }));
    }

    const shippingNum = dto.shipping !== undefined ? dto.shipping : Number(existing.shipping);
    const adjustmentNum = dto.adjustment !== undefined ? dto.adjustment : Number(existing.adjustment);
    const paidNum = dto.paidAmount !== undefined ? dto.paidAmount : Number(existing.paidAmount);
    const vatEnabled = dto.vatEnabled !== undefined ? dto.vatEnabled : true;

    const calc = InvoiceCalculator.calculate(rawItems, shippingNum, adjustmentNum, paidNum, vatEnabled);

    const updateData: any = {
      clientId: dto.clientId || existing.clientId,
      issueDate: dto.issueDate ? new Date(dto.issueDate) : existing.issueDate,
      dueDate: dto.dueDate !== undefined ? (dto.dueDate ? new Date(dto.dueDate) : null) : existing.dueDate,
      currency: dto.currency || existing.currency,
      vatEnabled: dto.vatEnabled !== undefined ? dto.vatEnabled : true,
      status: dto.status || existing.status,
      subtotal: calc.subtotal,
      discountTotal: calc.discountTotal,
      taxTotal: calc.taxTotal,
      shipping: calc.shipping,
      adjustment: calc.adjustment,
      grandTotal: calc.grandTotal,
      paidAmount: calc.paidAmount,
      dueAmount: calc.dueAmount,
      notes: dto.notes !== undefined ? dto.notes : existing.notes,
      terms: dto.terms !== undefined ? dto.terms : existing.terms,
      bankName: dto.bankName !== undefined ? dto.bankName : existing.bankName,
      accountName: dto.accountName !== undefined ? dto.accountName : existing.accountName,
      accountNumber: dto.accountNumber !== undefined ? dto.accountNumber : existing.accountNumber,
      branchName: dto.branchName !== undefined ? dto.branchName : existing.branchName,
      routingNumber: dto.routingNumber !== undefined ? dto.routingNumber : existing.routingNumber,
      bkashMerchant: dto.bkashMerchant !== undefined ? dto.bkashMerchant : existing.bkashMerchant,
      nagadMerchant: dto.nagadMerchant !== undefined ? dto.nagadMerchant : existing.nagadMerchant,
      transactionId: dto.transactionId !== undefined ? dto.transactionId : existing.transactionId,
      billedBy: (dto as any).billedBy !== undefined ? (dto as any).billedBy : (existing as any).billedBy,
      showBankDetails: (dto as any).showBankDetails !== undefined ? (dto as any).showBankDetails : (existing as any).showBankDetails,
      showBIN: (dto as any).showBIN !== undefined ? (dto as any).showBIN : (existing as any).showBIN,
      showTIN: (dto as any).showTIN !== undefined ? (dto as any).showTIN : (existing as any).showTIN,
    };

    if (dto.items && dto.items.length > 0) {
      updateData.items = calc.items;
    }

    await Invoice.findByIdAndUpdate(invoiceId, { $set: updateData });

    return this.getInvoiceById(businessId, invoiceId);
  }

  static async updateInvoiceStatus(businessId: string, invoiceId: string, dto: UpdateInvoiceStatusDto) {
    const existing = await this.getInvoiceById(businessId, invoiceId);

    let paidAmountNum = dto.paidAmount !== undefined ? dto.paidAmount : Number(existing.paidAmount);
    const grandTotalNum = Number(existing.grandTotal);

    if (dto.status === InvoiceStatus.PAID) {
      paidAmountNum = grandTotalNum;
    }

    const dueAmountNum = Math.max(0, grandTotalNum - paidAmountNum);

    await Invoice.findByIdAndUpdate(invoiceId, {
      $set: {
        status: dto.status,
        paidAmount: Number(paidAmountNum.toFixed(2)),
        dueAmount: Number(dueAmountNum.toFixed(2)),
      },
    });

    return this.getInvoiceById(businessId, invoiceId);
  }

  static async deleteInvoice(businessId: string, invoiceId: string) {
    await this.getInvoiceById(businessId, invoiceId);
    await Invoice.findByIdAndDelete(invoiceId);
  }
}
