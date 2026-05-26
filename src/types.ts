export interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  // Whether the input value was entered as VAT-inclusive (sales cost)
  isInclusive: boolean;
  // The price entered by the user (either inclusive total for the item, or exclusive rate based on toggle)
  inputPrice: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  date: string;
  clientName: string;
  clientAddress: string;
  clientVat: string; // 9 digits
  paymentMode: 'CASH' | 'CHEQUE' | 'OTHERS';
  items: InvoiceItem[];
  discountType: 'fixed' | 'percent';
  discountValue: number;
  createdAt: string;
}

export interface GasPreset {
  id: string;
  name: string;
  description: string;
  defaultPrice: number; // Inclusive Sales Cost
  defaultQty: number;
}
