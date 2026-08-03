export interface RawInvoiceItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  vatRate?: number;
  tax?: number;
}

export interface CalculatedInvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  vatRate: number;
  tax: number;
  total: number;
}

export interface CalculatedInvoiceSummary {
  items: CalculatedInvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shipping: number;
  adjustment: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
}

export class InvoiceCalculator {
  static calculate(
    rawItems: RawInvoiceItemInput[],
    shippingInput = 0,
    adjustmentInput = 0,
    paidAmountInput = 0,
    vatEnabled = true
  ): CalculatedInvoiceSummary {
    let subtotalNum = 0;
    let discountTotalNum = 0;
    let taxTotalNum = 0;

    const calculatedItems: CalculatedInvoiceItem[] = rawItems.map((item) => {
      const qty = Number(item.quantity);
      const price = Number(item.unitPrice);
      const disc = Number(item.discount || 0);
      const vatRateNum = Number(item.vatRate ?? 15);

      const taxableAmount = Math.max(0, qty * price - disc);
      const tx = !vatEnabled ? 0 : (item.tax !== undefined && item.tax !== null ? Number(item.tax) : (taxableAmount * vatRateNum) / 100);

      const totalNum = taxableAmount + tx;

      subtotalNum += qty * price;
      discountTotalNum += disc;
      taxTotalNum += tx;

      return {
        description: item.description,
        quantity: Number(qty.toFixed(2)),
        unitPrice: Number(price.toFixed(2)),
        discount: Number(disc.toFixed(2)),
        vatRate: Number(vatRateNum.toFixed(2)),
        tax: Number(tx.toFixed(2)),
        total: Number(totalNum.toFixed(2)),
      };
    });

    const shippingNum = Number(shippingInput || 0);
    const adjustmentNum = Number(adjustmentInput || 0);

    const grandTotalNum = subtotalNum - discountTotalNum + taxTotalNum + shippingNum + adjustmentNum;
    const paidNum = Number(paidAmountInput || 0);
    const dueNum = Math.max(0, grandTotalNum - paidNum);

    return {
      items: calculatedItems,
      subtotal: Number(subtotalNum.toFixed(2)),
      discountTotal: Number(discountTotalNum.toFixed(2)),
      taxTotal: Number(taxTotalNum.toFixed(2)),
      shipping: Number(shippingNum.toFixed(2)),
      adjustment: Number(adjustmentNum.toFixed(2)),
      grandTotal: Number(grandTotalNum.toFixed(2)),
      paidAmount: Number(paidNum.toFixed(2)),
      dueAmount: Number(dueNum.toFixed(2)),
    };
  }
}

