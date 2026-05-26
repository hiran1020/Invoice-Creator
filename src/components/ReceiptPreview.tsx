import { CalculatedInvoiceDetails } from '../utils';

interface ReceiptPreviewProps {
  calculated: CalculatedInvoiceDetails;
  invoiceNo: string;
  date: string;
  clientName: string;
  clientAddress: string;
  clientVat: string;
  paymentMode: 'CASH' | 'CHEQUE' | 'OTHERS';
  paperTheme: 'pink' | 'white' | 'carbon-blue' | 'thermal';
  printPreset: 'letter' | 'thermal';
  signatureText: string;
}

export default function ReceiptPreview({
  calculated,
  invoiceNo,
  date,
  clientName,
  clientAddress,
  clientVat,
  paymentMode,
  paperTheme,
  printPreset,
  signatureText,
}: ReceiptPreviewProps) {
  // Pad table with empty items up to minimum 5 rows to keep physical receipt proportions
  const minRows = 5;
  const currentItemsCount = calculated.items.length;
  const emptyRowsCount = Math.max(0, minRows - currentItemsCount);
  const emptyRows = Array.from({ length: emptyRowsCount });

  // Parse Client VAT/PAN (9 digit boxes)
  const vatDigits = clientVat.padEnd(9, ' ').slice(0, 9).split('');

  // Get theme styles
  const getThemeStyles = () => {
    switch (paperTheme) {
      case 'pink':
        return {
          bg: 'bg-[#ffebf3]', 
          border: 'border-[#b41d53]',
          text: 'text-[#8c113b]',
          mutedText: 'text-[#a12f5a]',
          primaryTint: 'bg-[#ffd3e4]',
          headerText: 'text-[#a30d47]',
          gridLine: 'border-[#e0b0c1]',
          gridLineHr: 'border-t-[#e0b0c1]',
          dottedLine: 'border-[#d4a0b1] border-dashed',
          inputBorder: 'border-[#c46a89]',
          boxBg: 'bg-white/40',
        };
      case 'carbon-blue':
        return {
          bg: 'bg-[#edf4fe]',
          border: 'border-[#1e40af]',
          text: 'text-[#1e3a8a]',
          mutedText: 'text-[#3b82f6]',
          primaryTint: 'bg-[#dbeafe]',
          headerText: 'text-[#1d4ed8]',
          gridLine: 'border-[#bad3fc]',
          gridLineHr: 'border-t-[#bad3fc]',
          dottedLine: 'border-[#93c5fd] border-dashed',
          inputBorder: 'border-[#60a5fa]',
          boxBg: 'bg-white/40',
        };
      case 'thermal':
        return {
          bg: 'bg-[#f4f4f5]',
          border: 'border-[#27272a]',
          text: 'text-[#18181b]',
          mutedText: 'text-[#71717a]',
          primaryTint: 'bg-[#e4e4e7]',
          headerText: 'text-[#09090b]',
          gridLine: 'border-[#d4d4d8]',
          gridLineHr: 'border-t-[#d4d4d8]',
          dottedLine: 'border-[#a1a1aa] border-dashed',
          inputBorder: 'border-[#a1a1aa]',
          boxBg: 'bg-white/40',
        };
      case 'white':
      default:
        return {
          bg: 'bg-white',
          border: 'border-slate-800',
          text: 'text-slate-800',
          mutedText: 'text-slate-500',
          primaryTint: 'bg-slate-100',
          headerText: 'text-slate-900',
          gridLine: 'border-slate-300',
          gridLineHr: 'border-t-slate-300',
          dottedLine: 'border-slate-300 border-dashed',
          inputBorder: 'border-slate-400',
          boxBg: 'bg-transparent',
        };
    }
  };

  const style = getThemeStyles();

  // Thermal width overrides vs regular letter width
  const isThermal = printPreset === 'thermal';

  return (
    <div className="w-full flex justify-center">
      {/* Printable Area Wrapper */}
      <div
        id="printable-receipt"
        className={`transition-all duration-300 select-none ${
          isThermal ? 'w-[320px]' : 'w-full max-w-[700px]'
        } ${style.bg} ${style.border} ${style.text} border-2 p-3.5 sm:p-6 md:p-8 rounded-lg shadow-xl relative overflow-hidden`}
        style={{
          fontFamily: "'Inter', sans-serif",
        }}
      >
        {/* Subtle Watermark Overlay for Pink / vintage carbon feel */}
        {paperTheme === 'pink' && (
          <div className="absolute inset-0 opacity-4 pointer-events-none mix-blend-multiply bg-[radial-gradient(#b41d53_0.5px,transparent_0.5px)] [background-size:12px_12px]" />
        )}

        {/* Outer border double-line aesthetic like physical bill book */}
        <div className={`absolute inset-1 sm:inset-2 border ${style.border} pointer-events-none rounded opacity-40`} />

        {/* --- Header Section --- */}
        <div className="text-center relative pb-3 border-b-2 border-double border-current z-10">
          <div className="flex justify-between items-start text-[8px] sm:text-[10px] uppercase tracking-wider font-semibold mb-1">
            <span className={style.mutedText}>* Subject to Lalitpur Jurisdiction</span>
            <span className="font-bold border border-current px-1.5 sm:px-2 py-0.5 rounded">TAX INVOICE</span>
          </div>

          <h1 
            className="text-base sm:text-2xl md:text-3.5xl font-extrabold tracking-wide mt-1 uppercase"
            style={{ fontFamily: "'Cinzel', 'Playfair Display', serif" }}
          >
            Shree Krishna Gas Suppliers
          </h1>
          <p className="text-[10px] sm:text-xs md:text-sm font-medium mt-0.5">
            Lalitpur, Nepal &bull; Mob No.: 9861148740
          </p>
          <div className="mt-2 flex justify-center items-center gap-1.5 text-[10px] sm:text-xs font-semibold">
            <span className="border border-current px-1.5 sm:px-2 py-0.5 rounded-sm bg-white/20">
              VAT No.: 619048284
            </span>
          </div>
        </div>

        {/* --- Metadata Details Section --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4 text-[11px] sm:text-xs font-medium z-10 relative">
          {/* Left Column - Client Info */}
          <div className="space-y-2">
            <div className="flex items-center">
              <span className="min-w-[80px] sm:min-w-[85px] font-bold">Clients Name:</span>
              <span className={`flex-1 border-b-2 ${style.dottedLine} pb-0.5 pl-1 font-semibold min-h-[19px] truncate`}>
                {clientName || <span className="text-transparent">______________________</span>}
              </span>
            </div>
            
            <div className="flex items-center">
              <span className="min-w-[80px] sm:min-w-[85px] font-bold">Address:</span>
              <span className={`flex-1 border-b-2 ${style.dottedLine} pb-0.5 pl-1 min-h-[19px] truncate`}>
                {clientAddress || <span className="text-transparent">______________________</span>}
              </span>
            </div>

            {/* Clients VAT Grid Boxes (Nepali Standard Style!) */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 pt-1">
              <span className="font-bold whitespace-nowrap text-[11px] sm:text-xs">Clients VAT No.:</span>
              <div className="flex gap-0.5 sm:gap-1">
                {vatDigits.map((char, index) => (
                  <span
                    key={index}
                    className={`w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center font-bold text-[10px] sm:text-xs border ${style.inputBorder} ${style.boxBg} rounded bg-white shadow-xs`}
                  >
                    {char === ' ' ? '' : char}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Invoice Metadata */}
          <div className="space-y-2 md:pl-4">
            <div className="flex items-center">
              <span className="min-w-[80px] sm:min-w-[85px] font-bold">Invoice No.:</span>
              <span className={`flex-1 border-b-2 ${style.dottedLine} pb-0.5 pl-1 font-mono font-bold text-[#b41d53] ${paperTheme === 'thermal' ? 'text-black' : ''}`}>
                {invoiceNo}
              </span>
            </div>

            <div className="flex items-center">
              <span className="min-w-[80px] sm:min-w-[85px] font-bold">Date:</span>
              <span className={`flex-1 border-b-2 ${style.dottedLine} pb-0.5 pl-1`}>
                {date || '........................'}
              </span>
            </div>

            {/* Mode of Payment ticks */}
            <div className="flex items-center">
              <span className="min-w-[80px] sm:min-w-[85px] font-bold">Payment Mode:</span>
              <div className="flex items-center gap-3">
                {(['CASH', 'CHEQUE', 'OTHERS'] as const).map((mode) => (
                  <label key={mode} className="flex items-center gap-1 cursor-not-allowed">
                    <span className={`w-3 h-3 rounded-full border border-current flex items-center justify-center text-[7px] font-black`}>
                      {paymentMode === mode && '●'}
                    </span>
                    <span className={`text-[10px] font-bold ${paymentMode === mode ? 'underline font-extrabold' : 'opacity-70'}`}>
                      {mode}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* --- Table Section --- */}
        <div className={`mt-4 sm:mt-5 border-2 ${style.border} rounded overflow-hidden shadow-xs bg-white/35 z-10 relative`}>
          <table className="w-full text-[10px] sm:text-xs text-left border-collapse">
            <thead>
              <tr className={`border-b-2 ${style.border} ${style.primaryTint} text-[8px] sm:text-[10px] tracking-wider font-extrabold uppercase`}>
                <th className="py-2 px-1 text-center border-r border-[#e0b0c1] last:border-r-0 w-[24px] sm:w-[40px]">S.No.</th>
                <th className="py-2 px-1.5 sm:px-3 border-r border-[#e0b0c1]">DESCRIPTION</th>
                <th className="py-2 px-1 text-center border-r border-[#e0b0c1] w-[35px] sm:w-[60px]">QTY</th>
                <th className="py-2 px-1.5 text-right border-r border-[#e0b0c1] w-[70px] sm:w-[110px]">RATE (Rs.)</th>
                <th className="py-2 px-2 sm:px-3 text-right w-[75px] sm:w-[110px]">AMOUNT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffd3e4]/30 font-medium">
              {calculated.items.map((item, index) => (
                <tr key={item.id} className="hover:bg-pink-100/10 transition-colors">
                  <td className={`py-1.5 px-1 text-center font-bold border-r ${style.gridLine} max-w-[24px] sm:max-w-[40px]`}>
                    {index + 1}
                  </td>
                  <td className={`py-1.5 px-1.5 sm:px-3 border-r ${style.gridLine} font-semibold break-words`}>
                    {item.description}
                  </td>
                  <td className={`py-1.5 px-1 text-center border-r ${style.gridLine} font-mono font-semibold`}>
                    {item.qty}
                  </td>
                  <td className={`py-1.5 px-1.5 text-right border-r ${style.gridLine} font-mono`}>
                    {item.rate.toFixed(2)}
                  </td>
                  <td className="py-1.5 px-2 sm:px-3 text-right font-mono font-bold">
                    {item.amount.toFixed(2)}
                  </td>
                </tr>
              ))}

              {/* Pad with empty rows matching real carbon billing pads */}
              {emptyRows.map((_, index) => (
                <tr key={`empty-${index}`} className="h-[28px] sm:h-[36px] opacity-25">
                  <td className={`py-1.5 px-1 text-center border-r ${style.gridLine}`}>
                    {currentItemsCount + index + 1}
                  </td>
                  <td className={`py-1.5 px-1.5 sm:px-3 border-r ${style.gridLine}`}></td>
                  <td className={`py-1.5 px-1 border-r ${style.gridLine}`}></td>
                  <td className={`py-1.5 px-1.5 border-r ${style.gridLine}`}></td>
                  <td className="py-1.5 px-2 sm:px-3 text-right"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* --- Calculation Totals & Words Panel --- */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 mt-4 z-10 relative">
          
          {/* Left Block - In Words & Jurisdiction */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-3">
            <div className={`border-2 ${style.border} ${style.boxBg} p-2.5 sm:p-3 rounded text-[11px] sm:text-xs leading-relaxed font-semibold shadow-xs`}>
              <span className="font-bold block text-[9px] sm:text-[10px] tracking-normal mb-1 opacity-75">In Words Rupees:</span>
              <p className="font-serif italic text-xs sm:text-sm text-[#8c113b] leading-tight" style={{ color: paperTheme === 'thermal' ? 'black' : undefined }}>
                {calculated.inWords}
              </p>
            </div>
            
            <div className="text-[9px] sm:text-[10px] space-y-0.5 font-semibold leading-relaxed">
              <p>{`* E.&.O.E.`}</p>
              <p className="opacity-75 font-normal">Please verify cylinder seal and weight before accepting delivery. Cylinders once sold are non-returnable.</p>
            </div>
          </div>

          {/* Right Block - Sub Total, Discount, VAT Calculations */}
          <div className="md:col-span-5">
            <div className={`border-2 ${style.border} rounded overflow-hidden shadow-xs`}>
              {/* Row 1: Sub Total */}
              <div className={`flex justify-between items-center px-2.5 sm:px-3 py-1 sm:py-1.5 border-b ${style.gridLine} text-[11px] sm:text-xs font-bold`}>
                <span>Sub Total:</span>
                <span className="font-mono">{calculated.subTotal.toFixed(2)}</span>
              </div>

              {/* Row 2: Discount */}
              <div className={`flex justify-between items-center px-2.5 sm:px-3 py-1 sm:py-1.5 border-b ${style.gridLine} text-[11px] sm:text-xs text-slate-500 font-semibold`}>
                <span className={style.mutedText}>Discount:</span>
                <span className={`font-mono ${style.mutedText}`}>
                  {calculated.discountAmount > 0 
                    ? `-${calculated.discountAmount.toFixed(2)}` 
                    : '---'
                  }
                </span>
              </div>

              {/* Row 3: Taxable Amount */}
              <div className={`flex justify-between items-center px-2.5 sm:px-3 py-1 sm:py-1.5 border-b ${style.gridLine} text-[11px] sm:text-xs font-bold ${style.primaryTint}`}>
                <span>Taxable Amount:</span>
                <span className="font-mono">{calculated.taxableAmount.toFixed(2)}</span>
              </div>

              {/* Row 4: 13% VAT */}
              <div className={`flex justify-between items-center px-2.5 sm:px-3 py-1 sm:py-1.5 border-b ${style.gridLine} text-[11px] sm:text-xs font-bold`}>
                <span>13% VAT:</span>
                <span className="font-mono">{calculated.vatAmount.toFixed(2)}</span>
              </div>

              {/* Row 5: Grand Total */}
              <div className="flex justify-between items-center px-2.5 sm:px-3 py-2 sm:py-2.5 bg-rose-950 text-white font-extrabold text-[11px] sm:text-sm border-t border-rose-950">
                <span className="tracking-wide uppercase">Grand Total:</span>
                <span className="font-mono text-xs sm:text-base">Rs. {calculated.grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- Signature Block --- */}
        <div className="mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-dashed border-current flex flex-col sm:flex-row justify-between gap-5 items-start sm:items-end z-10 relative">
          <div className="text-[9px] sm:text-[10px] font-semibold opacity-75">
            <p>Delivery Agent Name: _________________</p>
            <p className="mt-1">Signature: _______________________</p>
          </div>
          
          <div className="text-left sm:text-right flex flex-col items-start sm:items-end w-full sm:w-auto">
            <span className="text-[9px] sm:text-[10px] italic font-bold mb-4 sm:mb-6 block">For: Shree Krishna Gas Suppliers</span>
            <div className="flex flex-col items-center self-center sm:self-auto">
              {signatureText ? (
                <span className="font-serif italic text-base sm:text-lg leading-none py-1 border-b border-rose-900/40 text-rose-800" style={{ fontFamily: "'Playfair Display', serif", color: paperTheme === 'thermal' ? 'black' : undefined }}>
                  {signatureText}
                </span>
              ) : (
                <span className="w-24 h-5 border-b border-current opacity-50 block md:w-32" />
              )}
              <span className="text-[8px] sm:text-[9px] uppercase tracking-wider font-extrabold mt-1.5 block">Authorized Signatory</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
