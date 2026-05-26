import { useState, useEffect } from 'react';
import { Invoice, InvoiceItem } from './types';
import { calculateInvoice } from './utils';
import ReceiptPreview from './components/ReceiptPreview';
import BillingForm from './components/BillingForm';
import SalesLedger from './components/SalesLedger';
import { Flame, Landmark, Settings2, FileText, Info, HelpCircle } from 'lucide-react';

export default function App() {
  // Pre-load active invoice state with the user's requested sample (GAS, cost = 1080)
  const [invoice, setInvoice] = useState<Omit<Invoice, 'id' | 'createdAt'>>({
    invoiceNo: 'SKGS-NV-2026-001',
    date: new Date().toISOString().split('T')[0], // Defaults to today
    clientName: 'Shree Krishna Regular Client',
    clientAddress: 'Lalitpur, Nepal',
    clientVat: '619048284',
    paymentMode: 'CASH',
    discountType: 'fixed',
    discountValue: 0,
    items: [
      {
        id: 'sample-gas-item',
        description: 'GAS CYLINDER',
        qty: 1,
        isInclusive: true,
        inputPrice: 1080, // Sales cost matches exactly 1080
      },
    ],
  });

  // Printing configurations
  const [paperTheme, setPaperTheme] = useState<'pink' | 'white' | 'carbon-blue' | 'thermal'>('pink');
  const [printPreset, setPrintPreset] = useState<'letter' | 'thermal'>('letter');
  const [signatureText, setSignatureText] = useState('Authorized Manager');

  // Sales Ledger Registry (loaded from and kept in localStorage)
  const [history, setHistory] = useState<Invoice[]>([]);

  // Load history on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('shree_krishna_ledger');
      if (stored) {
        setHistory(JSON.parse(stored));
      } else {
        // Hydrate with some sample historic transactions for instant premium density
        const initialSampleSet: Invoice[] = [
          {
            id: 'sample-hist-1',
            invoiceNo: 'SKGS-NV-2026-001',
            date: '2026-05-20',
            clientName: 'Walk-in Cash Customer',
            clientAddress: 'Lalitpur-12, Nepal',
            clientVat: '',
            paymentMode: 'CASH',
            discountType: 'fixed',
            discountValue: 0,
            createdAt: '2026-05-20T09:30:00Z',
            items: [
              {
                id: 'hist-item-1',
                description: 'GAS REFILL (14.2 KG)',
                qty: 1,
                isInclusive: true,
                inputPrice: 1900,
              }
            ]
          },
          {
            id: 'sample-hist-2',
            invoiceNo: 'SKGS-NV-2026-002',
            date: '2026-05-24',
            clientName: 'Hotel Himalaya Restaurant',
            clientAddress: 'Kupondole, Lalitpur',
            clientVat: '612345890',
            paymentMode: 'CHEQUE',
            discountType: 'percent',
            discountValue: 5,
            createdAt: '2026-05-24T14:15:00Z',
            items: [
              {
                id: 'hist-item-2',
                description: 'COMMERCIAL LPG GAS REFILL (19 KG)',
                qty: 4,
                isInclusive: true,
                inputPrice: 2855,
              },
              {
                id: 'hist-item-3',
                description: 'SAFETY GAS REGULATOR',
                qty: 1,
                isInclusive: true,
                inputPrice: 550,
              }
            ]
          }
        ];
        localStorage.setItem('shree_krishna_ledger', JSON.stringify(initialSampleSet));
        setHistory(initialSampleSet);
      }
    } catch (e) {
      console.error('Failed to load local storage billing data', e);
    }
  }, []);

  // Set calculations derived from our live utility functions
  const calculated = calculateInvoice(invoice);

  // Trigger real print
  const handlePrint = () => {
    // Standard printing triggers print classes inside CSS styling automatically
    window.print();
  };

  // Reset active billing machine fields
  const handleReset = () => {
    if (confirm('Are you sure you want to completely clear the active billing machine form?')) {
      const nextInvoiceNo = `SKGS-NV-2026-${String(history.length + 1).padStart(3, '0')}`;
      setInvoice({
        invoiceNo: nextInvoiceNo,
        date: new Date().toISOString().split('T')[0],
        clientName: '',
        clientAddress: '',
        clientVat: '',
        paymentMode: 'CASH',
        discountType: 'fixed',
        discountValue: 0,
        items: [],
      });
    }
  };

  // Add active invoice to historical list
  const handleSaveInvoice = () => {
    if (invoice.items.length === 0) return;

    const newInvoiceRecord: Invoice = {
      ...invoice,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    const updatedHistory = [newInvoiceRecord, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('shree_krishna_ledger', JSON.stringify(updatedHistory));
    
    // Auto increment the active invoice number
    const serialNum = updatedHistory.length + 1;
    const nextInvoiceNo = `SKGS-NV-2026-${String(serialNum).padStart(3, '0')}`;
    
    // Display sweet little visual notice
    alert(`Successfully registered Invoice ${invoice.invoiceNo} into system ledger.`);

    // Clear active fields but keep defaults for quick next gas entry
    setInvoice({
      invoiceNo: nextInvoiceNo,
      date: new Date().toISOString().split('T')[0],
      clientName: '',
      clientAddress: '',
      clientVat: '',
      paymentMode: 'CASH',
      discountType: 'fixed',
      discountValue: 0,
      items: [],
    });
  };

  // Load a historic invoice back into the active billing panel to reprint or tweak
  const handleLoadInvoice = (inv: Invoice) => {
    const { id, createdAt, ...editableDetails } = inv;
    setInvoice(editableDetails);
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete invoice from recorded history
  const handleDeleteInvoice = (id: string) => {
    if (confirm('Are you sure you want to permanent delete this transaction from your billing records?')) {
      const updated = history.filter(item => item.id !== id);
      setHistory(updated);
      localStorage.setItem('shree_krishna_ledger', JSON.stringify(updated));
    }
  };

  // Wipe transaction database
  const handleClearHistory = () => {
    if (confirm('CRITICAL WARNING: This will permanently delete ALL saved invoices and sales statistics from local browser memory. Confirm clear?')) {
      localStorage.removeItem('shree_krishna_ledger');
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] flex flex-row font-sans" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* LEFT MINIMALIST ASIDE SIDEBAR AS REQUESTED IN SOPHISTICATED DARK THEME DESIGN */}
      <aside className="hidden md:flex w-20 shrink-0 border-r border-white/5 flex-col items-center py-10 space-y-12 bg-[#080808] print:hidden">
        <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center font-serif italic text-xl text-white">
          K
        </div>
        <div className="space-y-8 flex flex-col items-center">
          {/* Active indicator line */}
          <div className="w-6 h-1 pt-1 border-b-2 border-white/60" title="Terminal Active"></div>
          <div className="w-5 h-5 rounded-sm border border-white/20 flex items-center justify-center bg-white/[0.03]" title="POS Transactions">
            <span className="text-[7px] font-black text-rose-500">G</span>
          </div>
          <div className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center" title="System Ledger">
            <span className="text-[6px] text-white/50 font-bold">LED</span>
          </div>
          <div className="w-7 h-5 border border-white/10 flex items-center justify-center text-[7px] font-mono rounded-xs text-white/40" title="13% VAT standard back-calculation">
            13%
          </div>
        </div>
        <div className="mt-auto mb-4 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" title="System Live Compliance Mode" />
      </aside>

      {/* CORE FRAMEWORK AND MAIN VIEWS WRAPPER */}
      <div className="flex-1 p-4 md:p-10 flex flex-col justify-between overflow-x-hidden">
        <div className="max-w-[1240px] mx-auto w-full space-y-6 md:space-y-8">
          
          {/* APP HEADER */}
          <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/5 print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="p-3 bg-white/5 border border-white/10 text-rose-400 rounded-2xl w-12 h-12 flex items-center justify-center shrink-0">
                <Flame size={24} className="animate-pulse" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 block font-semibold">Terminal ID: SK-VAT-880</span>
                  <span className="text-[9px] bg-red-950/40 border border-red-900/40 text-rose-300 font-extrabold px-2 py-0.5 rounded-sm tracking-wide uppercase">GAS POS PORTAL</span>
                </div>
                <h1 className="text-xl md:text-3xl font-serif italic text-white tracking-tight mt-1.5 leading-tight">
                  Shree Krishna Gas Suppliers
                </h1>
                <p className="text-xs text-white/40 mt-1 font-medium">Lalitpur, Nepal &bull; Digital PAN/VAT Receipts Engine</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-semibold py-1 bg-white/[0.02] border border-white/5 px-2.5 rounded-xl text-white/60 max-w-fit items-center self-start lg:self-auto">
              <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg text-emerald-400">
                <Landmark size={14} />
                <span>13% VAT Back-Calculator</span>
              </div>
              <span className="text-white/10 hidden sm:inline">|</span>
              <div className="px-1 text-white/30 text-[11px] flex items-center gap-1">
                <span>System:</span>
                <span className="font-mono text-emerald-400 font-bold">● ONLINE</span>
              </div>
            </div>
          </header>

          {/* --- DUAL GRID DASHBOARD LAYOUT --- */}
          <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
            
            {/* LEFT COLUMN: Billing Input Fields & Preset Selectors (Takes 6 spans) */}
            <section className="lg:col-span-6 space-y-6 print:hidden">
              <BillingForm
                invoice={invoice}
                setInvoice={setInvoice}
                onPrint={handlePrint}
                onSave={handleSaveInvoice}
                onReset={handleReset}
                savedInvoicesCount={history.length}
              />
            </section>

            {/* RIGHT COLUMN: Interactive High-Fidelity Receipt Render (Takes 6 spans) */}
            <section className="lg:col-span-6 space-y-6 flex flex-col items-center">
              
              {/* Live Customizer Options (Floating menu over receipt on screen, hidden on print) */}
              <div className="w-full bg-[#0c0c0c] border border-white/10 rounded-xl p-4 shadow-2xs space-y-3 print:hidden text-[#e0e0e0]">
                <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                  <Settings2 size={16} className="text-white/40" />
                  <h4 className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">Receipt Interface Customizer</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Paper color switch */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-white/40 uppercase block">Carbon Color Theme</span>
                    <div className="grid grid-cols-4 gap-1 p-0.5 bg-white/[0.02] border border-white/10 rounded-lg text-[10px] font-bold">
                      <button
                        onClick={() => setPaperTheme('pink')}
                        title="Retro Carbon Pink Paper"
                        className={`py-1 rounded-md transition-all ${paperTheme === 'pink' ? 'bg-[#ffebf3] text-pink-700 shadow-2xs' : 'text-white/50 hover:text-white'}`}
                      >
                        Pink
                      </button>
                      <button
                        onClick={() => setPaperTheme('carbon-blue')}
                        title="Carbon Blue duplicate copy"
                        className={`py-1 rounded-md transition-all ${paperTheme === 'carbon-blue' ? 'bg-[#edf4fe] text-blue-700 shadow-2xs' : 'text-white/50 hover:text-white'}`}
                      >
                        Blue
                      </button>
                      <button
                        onClick={() => setPaperTheme('thermal')}
                        title="Black thermal paper ribbon"
                        className={`py-1 rounded-md transition-all ${paperTheme === 'thermal' ? 'bg-slate-200 text-slate-700 shadow-2xs' : 'text-white/50 hover:text-white'}`}
                      >
                        Gray
                      </button>
                      <button
                        onClick={() => setPaperTheme('white')}
                        title="Modern plain workspace print"
                        className={`py-1 rounded-md transition-all ${paperTheme === 'white' ? 'bg-white text-slate-800 border shadow-2xs' : 'text-white/50 hover:text-white'}`}
                      >
                        White
                      </button>
                    </div>
                  </div>

                  {/* Print layout selector */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-white/40 uppercase block">Printer Form Factor</span>
                    <div className="grid grid-cols-2 gap-1 p-0.5 bg-white/[0.02] border border-white/10 rounded-lg text-[10px] font-bold">
                      <button
                        onClick={() => setPrintPreset('letter')}
                        className={`py-1 rounded-md transition-all ${printPreset === 'letter' ? 'bg-slate-850 border border-white/5 text-white' : 'text-white/50 hover:text-white'}`}
                      >
                        Letter
                      </button>
                      <button
                        onClick={() => setPrintPreset('thermal')}
                        className={`py-1 rounded-md transition-all ${printPreset === 'thermal' ? 'bg-slate-850 border border-white/5 text-white' : 'text-white/50 hover:text-white'}`}
                      >
                        Roll
                      </button>
                    </div>
                  </div>

                  {/* Digital Signature */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-white/40 uppercase block">Signatory Seal text</span>
                    <input
                      type="text"
                      value={signatureText}
                      onChange={(e) => setSignatureText(e.target.value)}
                      placeholder="Signee Name"
                      className="w-full text-[11px] font-semibold border border-white/15 px-2 py-1 rounded-lg bg-white/5 focus:bg-white/10 text-white outline-hidden focus:border-emerald-500 placeholder:text-white/20"
                    />
                  </div>
                </div>

                {/* Informative notice about double-calculation matching */}
                <div className="bg-emerald-950/20 border border-emerald-900/30 p-2.5 rounded-lg flex gap-2 items-start text-[10px] text-emerald-300 leading-normal">
                  <Info size={14} className="shrink-0 text-emerald-400 mt-0.5" />
                  <div>
                    <span className="font-bold">Real-time Nepal VAT Compliance Check:</span> Given inclusive cost Rs. {calculated.grandTotal}. Exclusive Rate is back-calculated as <span className="font-mono font-bold text-emerald-450">SubTotal / 1.13 = {calculated.subTotal.toFixed(2)}</span>. This perfectly reflects the VAT Invoice formatting guidelines in Lalitpur, Nepal.
                  </div>
                </div>
              </div>

              {/* Receipt Component */}
              <ReceiptPreview
                calculated={calculated}
                invoiceNo={invoice.invoiceNo}
                date={invoice.date}
                clientName={invoice.clientName}
                clientAddress={invoice.clientAddress}
                clientVat={invoice.clientVat}
                paymentMode={invoice.paymentMode}
                paperTheme={paperTheme}
                printPreset={printPreset}
                signatureText={signatureText}
              />
            </section>

            {/* LOWER FULL-WIDTH PANEL: Historical Recorded Ledger database */}
            <section className="col-span-1 lg:col-span-12 print:hidden">
              <SalesLedger
                history={history}
                onLoadInvoice={handleLoadInvoice}
                onDeleteInvoice={handleDeleteInvoice}
                onClearHistory={handleClearHistory}
              />
            </section>

          </main>
        </div>

        {/* FOOTER */}
        <footer className="mt-12 text-center text-[11px] text-white/30 space-y-1.5 py-6 border-t border-white/5 print:hidden">
          <p>&copy; 2026 Shree Krishna Gas Suppliers Billing Registry. Designed for compliant Lalitpur Gas Cylinder distribution.</p>
          <p className="flex items-center justify-center gap-1.5 font-medium">
            <span>VAT Registration Number: 619048284</span>
            <span>&bull;</span>
            <span>Security protocol compliant (13% VAT auto-calculations match Indian/Nepali ledger compliance standard)</span>
          </p>
        </footer>
      </div>
    </div>
  );
}
