import { Invoice } from '../types';
import { calculateInvoice } from '../utils';
import { Trash2, ExternalLink, Download, Coins, Landmark, Calendar, Search } from 'lucide-react';
import { useState } from 'react';

interface SalesLedgerProps {
  history: Invoice[];
  onLoadInvoice: (inv: Invoice) => void;
  onDeleteInvoice: (id: string) => void;
  onClearHistory: () => void;
}

export default function SalesLedger({
  history,
  onLoadInvoice,
  onDeleteInvoice,
  onClearHistory,
}: SalesLedgerProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate global summary stats
  const totalSales = history.reduce((acc, inv) => {
    const calc = calculateInvoice(inv);
    return acc + calc.grandTotal;
  }, 0);

  const totalVat = history.reduce((acc, inv) => {
    const calc = calculateInvoice(inv);
    return acc + calc.vatAmount;
  }, 0);

  const cashPayments = history.filter(inv => inv.paymentMode === 'CASH').length;
  const chequePayments = history.filter(inv => inv.paymentMode === 'CHEQUE').length;
  const otherPayments = history.filter(inv => inv.paymentMode === 'OTHERS').length;

  const filteredHistory = history.filter(inv => {
    const term = searchTerm.toLowerCase();
    return (
      inv.invoiceNo.toLowerCase().includes(term) ||
      inv.clientName.toLowerCase().includes(term) ||
      inv.clientAddress.toLowerCase().includes(term) ||
      inv.clientVat.includes(term)
    );
  });

  // Export dynamically to CSV file
  const handleExportCSV = () => {
    if (history.length === 0) return;
    
    // Construct CSV dynamic string
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Invoice No,Date,Client Name,Client Address,Client VAT No,Payment Mode,Sub Total,Discount,Taxable Amount,13% VAT,Grand Total\n';

    history.forEach((inv) => {
      const calc = calculateInvoice(inv);
      const row = [
        `"${inv.invoiceNo}"`,
        `"${inv.date}"`,
        `"${inv.clientName.replace(/"/g, '""')}"`,
        `"${inv.clientAddress.replace(/"/g, '""')}"`,
        `"${inv.clientVat}"`,
        `"${inv.paymentMode}"`,
        calc.subTotal.toFixed(2),
        calc.discountAmount.toFixed(2),
        calc.taxableAmount.toFixed(2),
        calc.vatAmount.toFixed(2),
        calc.grandTotal.toFixed(2)
      ].join(',');
      csvContent += row + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `shree_krishna_sales_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-[#0c0c0c] border border-white/10 rounded-2xl p-6 space-y-6 text-[#e0e0e0]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div>
          <h2 className="text-lg font-serif italic text-white tracking-tight flex items-center gap-2">
            <Landmark size={20} className="text-rose-400" />
            Shree Krishna Gas Sales Ledger & Performance Metrics
          </h2>
          <p className="text-xs text-white/40 mt-0.5">Persisted local databases recording total gas transaction values, historical records, and VAT taxes.</p>
        </div>

        {history.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-white/5 border border-white/10 text-white rounded-lg hover:bg-white/10 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
            >
              <Download size={13} />
              Export to CSV
            </button>
            <button
              onClick={onClearHistory}
              className="px-3 py-1.5 bg-[#050505] border border-white/5 hover:bg-white/5 text-white/60 rounded-lg text-xs font-bold transition-all"
            >
              Clear Ledger Database
            </button>
          </div>
        )}
      </div>

      {/* Stats Cards (Bento Style!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total revenue */}
        <div className="bg-[#080808] border border-white/10 p-4 rounded-xl space-y-1 relative overflow-hidden">
          <div className="absolute top-2 right-2 p-1 bg-white/5 text-emerald-400 rounded-lg">
            <Coins size={15} />
          </div>
          <span className="text-[10px] text-white/40 font-extrabold uppercase tracking-wider block">Total Sales</span>
          <p className="font-mono text-xl font-black text-emerald-400">Rs. {totalSales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <div className="text-[10px] text-white/30 font-medium">After-tax cumulative turnover</div>
        </div>

        {/* VAT Tax collection */}
        <div className="bg-[#080808] border border-white/10 p-4 rounded-xl space-y-1 relative overflow-hidden">
          <div className="absolute top-2 right-2 p-1 bg-white/5 text-rose-400 rounded-lg">
            <Landmark size={15} />
          </div>
          <span className="text-[10px] text-white/40 font-extrabold uppercase tracking-wider block">13% VAT Collected</span>
          <p className="font-mono text-xl font-black text-rose-400">Rs. {totalVat.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <div className="text-[10px] text-white/30 font-medium">Government tax compliance registry</div>
        </div>

        {/* Total Invoices */}
        <div className="bg-[#080808] border border-white/10 p-4 rounded-xl space-y-1 relative overflow-hidden">
          <div className="absolute top-2 right-2 p-1 bg-white/5 text-blue-400 rounded-lg">
            <Calendar size={15} />
          </div>
          <span className="text-[10px] text-white/40 font-extrabold uppercase tracking-wider block">Total Receipts</span>
          <p className="font-mono text-xl font-black text-blue-400">{history.length} Invoices</p>
          <div className="text-[10px] text-white/30 font-medium">Generated bill book slips</div>
        </div>

        {/* Mode of payment distributions */}
        <div className="bg-[#080808] border border-white/10 p-4 rounded-xl space-y-1 relative overflow-hidden col-span-1 sm:col-span-2 lg:col-span-1">
          <span className="text-[10px] text-white/40 font-extrabold uppercase tracking-wider block mb-1">Payment Mode Split</span>
          <div className="space-y-1">
            <div className="flex flex-wrap justify-between gap-1 text-[10px] font-bold">
              <span className="text-emerald-400">CASH: {cashPayments}</span>
              <span className="text-amber-400">CHEQUE: {chequePayments}</span>
              <span className="text-[#a855f7]">OTHERS: {otherPayments}</span>
            </div>
            {/* Visual stacked gauge */}
            <div className="h-1.5 rounded-full bg-white/5 overflow-hidden flex">
              {history.length > 0 ? (
                <>
                  <div className="bg-emerald-500" style={{ width: `${(cashPayments / history.length) * 100}%` }} />
                  <div className="bg-amber-400" style={{ width: `${(chequePayments / history.length) * 100}%` }} />
                  <div className="bg-[#a855f7]" style={{ width: `${(otherPayments / history.length) * 100}%` }} />
                </>
              ) : (
                <div className="w-full bg-white/5" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Historical List table */}
      <div className="bg-[#080808] border border-white/10 rounded-xl overflow-hidden">
        {/* Simple invoice search */}
        <div className="p-4 border-b border-white/10 flex items-center gap-2 bg-[#0c0c0c]/40">
          <Search size={15} className="text-white/40" />
          <input
            type="text"
            placeholder="Search invoice by number, customer name, PAN, address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-0 text-xs w-full focus:ring-0 focus:outline-hidden font-medium text-white placeholder:text-white/20"
          />
        </div>

        {filteredHistory.length === 0 ? (
          <div className="text-center py-10 px-4 text-white/40">
            <p className="text-xs font-bold text-white/50">No records found matching your search.</p>
            <p className="text-[10px] mt-0.5">Please save your active invoices to record them in the registry ledger list.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#0c0c0c]/80 border-b border-white/10 font-bold text-rose-300 text-[10px] tracking-wider">
                  <th className="py-2.5 px-4 uppercase">INVOICE NO</th>
                  <th className="py-2.5 px-3 uppercase">DATE</th>
                  <th className="py-2.5 px-3 uppercase">CUSTOMER NAME</th>
                  <th className="py-2.5 px-3 text-center uppercase">PAY MODE</th>
                  <th className="py-2.5 px-3 text-right uppercase">VAT (13%)</th>
                  <th className="py-2.5 px-4 text-right uppercase">TOTAL Turnover</th>
                  <th className="py-2.5 px-4 text-center uppercase">OPERATION ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium">
                {filteredHistory.map((inv) => {
                  const calc = calculateInvoice(inv);
                  return (
                    <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-2 px-4 font-mono font-bold text-rose-400">{inv.invoiceNo}</td>
                      <td className="py-2 px-3 text-white/50">{inv.date}</td>
                      <td className="py-2 px-3 truncate max-w-[150px]">
                        <p className="font-bold text-white/90">{inv.clientName}</p>
                        <span className="text-[9px] text-white/30 block truncate">{inv.clientAddress} {inv.clientVat && `(VAT: ${inv.clientVat})`}</span>
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wide ${
                          inv.paymentMode === 'CASH' ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-900/40' :
                          inv.paymentMode === 'CHEQUE' ? 'bg-amber-950/40 text-amber-300 border border-amber-900/40' :
                          'bg-purple-950/40 text-purple-300 border border-purple-900/40'
                        }`}>
                          {inv.paymentMode}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-semibold text-white/60">Rs.{calc.vatAmount.toFixed(2)}</td>
                      <td className="py-2 px-4 text-right font-mono font-bold text-[#e0e0e0]">Rs.{calc.grandTotal.toFixed(2)}</td>
                      <td className="py-2 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => onLoadInvoice(inv)}
                            className="text-[10px] bg-white/5 hover:bg-white/10 text-white font-bold py-1 px-2.5 rounded border border-white/10 transition-all flex items-center gap-1 shadow-2xs"
                            title="Load Invoice to Active Machine Screen"
                          >
                            <ExternalLink size={11} className="text-white/70" />
                            Load Bill
                          </button>
                          <button
                            onClick={() => onDeleteInvoice(inv.id)}
                            className="p-1 px-1.5 text-white/40 hover:text-rose-400 hover:bg-white/5 rounded transition-all"
                            title="Remove Invoice"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
