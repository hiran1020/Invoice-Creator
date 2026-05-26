import { Invoice, InvoiceItem, GasPreset } from './types';

export interface CalculatedItem {
  id: string;
  description: string;
  qty: number;
  isInclusive: boolean;
  inputPrice: number;
  rate: number; // VAT-exclusive rate
  amount: number; // QTY * rate
  inclusiveTotal: number; // QTY * inputPrice (or calculated inclusive)
}

export interface CalculatedInvoiceDetails {
  items: CalculatedItem[];
  subTotal: number;
  discountAmount: number;
  taxableAmount: number;
  vatAmount: number;
  grandTotal: number;
  inWords: string;
}

// Convert a number to Indian/Nepalese English words (Rupees and Paisa)
export function numberToWords(amount: number): string {
  if (amount === 0) return 'Zero Rupees Only';

  const singleDigits = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teenDigits = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const doubleDigits = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const convertLessThanThousand = (num: number): string => {
    let text = '';
    if (num >= 100) {
      text += singleDigits[Math.floor(num / 100)] + ' Hundred ';
      num %= 100;
    }
    if (num >= 20) {
      text += doubleDigits[Math.floor(num / 10)] + ' ';
      num %= 10;
    }
    if (num >= 10) {
      text += teenDigits[num - 10] + ' ';
      num = 0;
    }
    if (num > 0) {
      text += singleDigits[num] + ' ';
    }
    return text.trim();
  };

  const convertNepalFormat = (num: number): string => {
    if (num === 0) return '';
    let text = '';

    // Indian/Nepali numbering units: Crore (1,00,00,000), Lakh (1,00,00), Thousand (1,000)
    const crore = Math.floor(num / 10000000);
    num %= 10000000;

    const lakh = Math.floor(num / 100000);
    num %= 100000;

    const thousand = Math.floor(num / 1000);
    num %= 1000;

    const remaining = num;

    if (crore > 0) {
      text += convertLessThanThousand(crore) + ' Crore ';
    }
    if (lakh > 0) {
      text += convertLessThanThousand(lakh) + ' Lakh ';
    }
    if (thousand > 0) {
      text += convertLessThanThousand(thousand) + ' Thousand ';
    }
    if (remaining > 0) {
      text += convertLessThanThousand(remaining);
    }

    return text.trim();
  };

  const rounded = Math.round(amount * 100) / 100;
  const rupeesPart = Math.floor(rounded);
  const paisePart = Math.round((rounded - rupeesPart) * 100);

  let result = '';

  if (rupeesPart > 0) {
    result += convertNepalFormat(rupeesPart) + ' Rupees';
  } else {
    result += 'Zero Rupees';
  }

  if (paisePart > 0) {
    result += ' and ' + convertLessThanThousand(paisePart) + ' Paisa';
  }

  return result.trim() + ' Only';
}

export function calculateInvoice(invoice: Omit<Invoice, 'id' | 'createdAt'>): CalculatedInvoiceDetails {
  const calculatedItems: CalculatedItem[] = invoice.items.map((item) => {
    let rate: number;
    let amount: number;
    let inclusiveTotal: number;

    if (item.isInclusive) {
      // Back-calculate the rate (excl. 13% VAT) from the inclusive unit price
      rate = item.inputPrice / 1.13;
      // Round to 2 decimals to match Nepalese standard VAT pricing logic
      const roundedRate = Math.round(rate * 100) / 100;
      amount = roundedRate * item.qty;
      inclusiveTotal = Math.round((item.inputPrice * item.qty) * 100) / 100;
      
      return {
        id: item.id,
        description: item.description,
        qty: item.qty,
        isInclusive: true,
        inputPrice: item.inputPrice,
        rate: roundedRate,
        amount: Math.round(amount * 100) / 100,
        inclusiveTotal,
      };
    } else {
      // Normal calculation: input is exclusive rate
      rate = item.inputPrice;
      amount = rate * item.qty;
      inclusiveTotal = amount * 1.13;

      return {
        id: item.id,
        description: item.description,
        qty: item.qty,
        isInclusive: false,
        inputPrice: item.inputPrice,
        rate: Math.round(rate * 100) / 100,
        amount: Math.round(amount * 100) / 100,
        inclusiveTotal: Math.round(inclusiveTotal * 100) / 100,
      };
    }
  });

  const subTotal = calculatedItems.reduce((acc, item) => acc + item.amount, 0);

  let discountAmount = 0;
  if (invoice.discountType === 'percent') {
    discountAmount = Math.round((subTotal * (invoice.discountValue / 100)) * 100) / 100;
  } else {
    discountAmount = Math.round(invoice.discountValue * 100) / 100;
  }

  // Cap discount at subtotal
  const finalDiscountAmount = Math.min(discountAmount, subTotal);

  const taxableAmount = Math.round((subTotal - finalDiscountAmount) * 100) / 100;
  const vatAmount = Math.round((taxableAmount * 0.13) * 100) / 100;
  const grandTotal = Math.round((taxableAmount + vatAmount) * 100) / 100;

  const inWords = numberToWords(grandTotal);

  return {
    items: calculatedItems,
    subTotal: Math.round(subTotal * 100) / 100,
    discountAmount: finalDiscountAmount,
    taxableAmount,
    vatAmount,
    grandTotal,
    inWords,
  };
}

export const GAS_PRESETS: GasPreset[] = [
  {
    id: 'lpg_refill',
    name: '14.2kg LPG Gas Refill',
    description: 'GAS REFILL (14.2 KG)',
    defaultPrice: 1900, // NPR inclusive of 13% VAT
    defaultQty: 1,
  },
  {
    id: 'lpg_cylinder_new',
    name: 'New Cylinder + Gas',
    description: 'NEW LPG CYLINDER WITH GAS',
    defaultPrice: 4200,
    defaultQty: 1,
  },
  {
    id: 'gas_regulator',
    name: 'Safety Gas Regulator',
    description: 'GAS REGULATOR',
    defaultPrice: 550,
    defaultQty: 1,
  },
  {
    id: 'gas_hose',
    name: 'Premium Gas Hose (1.5m)',
    description: 'GAS HOSE PIPE',
    defaultPrice: 350,
    defaultQty: 1,
  },
  {
    id: 'stove_service',
    name: 'Single Burner Stove Service',
    description: 'STOVE REPAIR & SERVICE',
    defaultPrice: 300,
    defaultQty: 1,
  },
  {
    id: 'lpg_commercial',
    name: '19kg Commercial Gas Refill',
    description: 'COMMERCIAL LPG GAS Refill (19 KG)',
    defaultPrice: 2850,
    defaultQty: 1,
  }
];
