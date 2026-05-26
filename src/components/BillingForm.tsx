import React, { useState } from 'react';
import { InvoiceItem, Invoice, GasPreset } from '../types';
import { GAS_PRESETS } from '../utils';
import { Plus, Trash2, RotateCcw, Printer, Save, Flame, Sparkles, ReceiptText, HelpCircle } from 'lucide-react';

interface BillingFormProps {
  invoice: Omit<Invoice, 'id' | 'createdAt'>;
  setInvoice: React.Dispatch<React.SetStateAction<Omit<Invoice, 'id' | 'createdAt'>>>;
  onPrint: () => void;
  onSave: () => void;
  onReset: () => void;
  savedInvoicesCount: number;
}

export default function BillingForm({
  invoice,
  setInvoice,
  onPrint,
  onSave,
  onReset,
  savedInvoicesCount
}: BillingFormProps) {
  // Temporary state for the active item being added manually
  const [descInput, setDescInput] = useState('');
  const [qtyInput, setQtyInput] = useState<number>(1);
  const [priceInput, setPriceInput] = useState<string>('');
  const [isInclusiveInput, setIsInclusiveInput] = useState(true);

  // Auto-fill Client detail presets for convenience
  const fillGuestClient = () => {
    setInvoice(prev => ({
      ...prev,
      clientName: 'Walk-in Cash Customer',
      clientAddress: 'Lalitpur, Nepal',
      clientVat: '',
    }));
  };

  const fillDealerClient = () => {
    setInvoice(prev => ({
      ...prev,
      clientName: 'Hotel Himalaya Restaurant',
      clientAddress: 'Kupondole, Lalitpur',
      clientVat: '500293817',
    }));
  };

  // Add a manual item to the table
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!descInput.trim()) return;
    const itemPrice = parseFloat(priceInput) || 0;
    if (itemPrice <= 0) return;

    const newItem: InvoiceItem = {
      id: crypto.randomUUID(),
      description: descInput.toUpperCase(),
      qty: qtyInput,
      isInclusive: isInclusiveInput,
      inputPrice: itemPrice,
    };

    setInvoice(prev => ({
      ...prev,
      items: [...prev.items, newItem],
    }));

    // Reset manual form input
    setDescInput('');
    setQtyInput(1);
    setPriceInput('');
  };

  // Append preset item immediately to Table
  const handleAddPreset = (preset: GasPreset) => {
    const newItem: InvoiceItem = {
      id: crypto.randomUUID(),
      description: preset.description,
      qty: preset.defaultQty,
      isInclusive: true,
      inputPrice: preset.defaultPrice,
    };

    setInvoice(prev => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  // Delete item from current invoice list
  const handleDeleteItem = (itemId: string) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId),
    }));
  };

  const updateItemQty = (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === itemId ? { ...item, qty: newQty } : item),
    }));
  };

  const updateItemPrice = (itemId: string, newPrice: number) => {
    if (newPrice < 0) return;
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === itemId ? { ...item, inputPrice: newPrice } : item),
    }));
  };

  // Safe PAN/VAT formatting
  const handleVatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 9);
    setInvoice(prev => ({ ...prev, clientVat: val }));
  };

  return (
    <div className="space-y-6 text-[#e0e0e0]">
      {/* SECTION 1: Customer & Invoice Metadata */}
      <div className="bg-[#0c0c0c] rounded-xl border border-white/10 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-white/5 text-rose-400 rounded-lg">
              <Flame size={18} className="animate-pulse" />
            </span>
            <h2 className="font-bold text-white text-xs tracking-[0.2em] uppercase">CLIENT & INVOICE DETAILS</h2>
          </div>
          <div className="flex gap-1.5 self-start sm:self-auto">
            <button
              onClick={fillGuestClient}
              className="text-[10px] bg-white/5 hover:bg-white/10 text-white font-bold py-1 px-2.5 rounded-lg transition-all border border-white/5"
            >
              Guest Customer
            </button>
            <button
              onClick={fillDealerClient}
              className="text-[10px] bg-white/5 hover:bg-white/10 text-white/80 font-bold py-1 px-2.5 rounded-lg transition-all border border-white/5"
            >
              Fill Sample Restaurant
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] tracking-wider font-bold text-white/40 block uppercase">Client Name</label>
            <input
              type="text"
              placeholder="e.g. Ram Bahadur Shrestha"
              value={invoice.clientName}
              onChange={(e) => setInvoice(prev => ({ ...prev, clientName: e.target.value }))}
              className="w-full text-sm border border-white/10 rounded-lg px-3 py-2 bg-[#080808] text-white focus:bg-[#0e0e0e] focus:border-rose-500 outline-hidden transition-all placeholder:text-white/20"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] tracking-wider font-bold text-white/40 block uppercase">Client Address</label>
            <input
              type="text"
              placeholder="e.g. Kupondole, Lalitpur"
              value={invoice.clientAddress}
              onChange={(e) => setInvoice(prev => ({ ...prev, clientAddress: e.target.value }))}
              className="w-full text-sm border border-white/10 rounded-lg px-3 py-2 bg-[#080808] text-white focus:bg-[#0e0e0e] focus:border-rose-500 outline-hidden transition-all placeholder:text-white/20"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] tracking-wider font-bold text-white/40 block uppercase flex items-center justify-between">
              <span>Client VAT/PAN No (9-Digit)</span>
              {invoice.clientVat && invoice.clientVat.length < 9 && (
                <span className="text-[10px] text-amber-400 font-semibold lowercase">Needs {9 - invoice.clientVat.length} more digits</span>
              )}
            </label>
            <input
              type="text"
              placeholder="e.g. 619048284"
              value={invoice.clientVat}
              onChange={handleVatChange}
              className="w-full text-sm font-mono border border-white/10 rounded-lg px-3 py-2 bg-[#080808] text-white focus:bg-[#0e0e0e] focus:border-rose-500 outline-hidden transition-all placeholder:text-white/20 placeholder:font-sans"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] tracking-wider font-bold text-white/40 block uppercase font-mono">Invoice Number</label>
            <input
              type="text"
              placeholder="e.g. SK-1094"
              value={invoice.invoiceNo}
              onChange={(e) => setInvoice(prev => ({ ...prev, invoiceNo: e.target.value }))}
              className="w-full text-sm font-mono border border-white/10 rounded-lg px-3 py-2 bg-[#080808] text-white focus:bg-[#0e0e0e] focus:border-rose-500 outline-hidden transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] tracking-wider font-bold text-white/40 block uppercase">Invoice Date</label>
            <input
              type="date"
              value={invoice.date}
              onChange={(e) => setInvoice(prev => ({ ...prev, date: e.target.value }))}
              className="w-full text-sm border border-white/10 rounded-lg px-3 py-2 bg-[#080808] text-white focus:bg-[#0e0e0e] focus:border-rose-500 outline-hidden transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] tracking-wider font-bold text-white/40 block uppercase">Payment Mode</label>
            <div className="grid grid-cols-3 gap-1.5 pt-0.5">
              {(['CASH', 'CHEQUE', 'OTHERS'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setInvoice(prev => ({ ...prev, paymentMode: mode }))}
                  className={`py-1.5 px-1 rounded-lg text-xs font-bold uppercase transition-all border ${
                    invoice.paymentMode === mode
                      ? 'bg-rose-955 bg-rose-950 border-white/20 text-white shadow-xs'
                      : 'bg-[#080808] border-white/10 hover:bg-white/[0.04] text-white/60'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Gas Preset Launchers (Fast Billing!) */}
      <div className="bg-[#0c0c0c] rounded-xl border border-white/10 p-5 space-y-3">
        <div className="flex items-center gap-1.5 pb-2 border-b border-white/5">
          <span className="p-1 bg-white/5 text-amber-400 rounded-md">
            <Sparkles size={16} />
          </span>
          <h3 className="text-xs font-extrabold text-white uppercase tracking-[0.15em]">Fast Gas Billing Presets</h3>
        </div>
        <p className="text-[11px] text-white/40">Clicking any preset appends it directly to your invoice. Pre-loaded with current standard market prices inclusive of 13% tax.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {GAS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleAddPreset(preset)}
              className="flex justify-between items-center p-2 rounded-lg border border-white/5 bg-[#080808]/70 hover:bg-white/[0.03] hover:border-white/15 text-left transition-all group"
            >
              <div className="truncate pr-1">
                <p className="text-[11px] font-bold text-white/90 group-hover:text-white truncate">{preset.name}</p>
                <span className="text-[9px] text-white/40 block font-mono">Cost: Rs.{preset.defaultPrice} ({preset.description})</span>
              </div>
              <Plus size={14} className="text-white/40 group-hover:text-white shrink-0 select-none ml-1" />
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 3: Add Custom Line Item manually */}
      <form onSubmit={handleAddItem} className="bg-[#0c0c0c] rounded-xl border border-white/10 p-5 space-y-3">
        <div className="flex items-center gap-1.5 pb-2 border-b border-white/5">
          <span className="p-1 bg-white/5 text-rose-400 rounded-md">
            <Plus size={16} />
          </span>
          <h3 className="text-xs font-extrabold text-white uppercase tracking-[0.15em]">Add Custom Line Item</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          {/* Item description */}
          <div className="md:col-span-4 space-y-1">
            <label className="text-[10px] font-extrabold text-white/40 uppercase block">Item Description</label>
            <input
              type="text"
              placeholder="e.g. STOVE NOZZLE REPLACEMENT"
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              className="w-full text-sm border border-white/10 rounded-lg px-2.5 py-1.5 bg-[#080808] text-white focus:bg-[#0e0e0e] focus:border-rose-500 outline-hidden transition-all placeholder:text-white/20"
            />
          </div>

          {/* Core pricing math toggle logic requested by user! */}
          <div className="md:col-span-3 space-y-1">
            <label className="text-[10px] font-extrabold text-white/40 uppercase flex justify-between">
              <span>Price Entry Type</span>
              <span className={`font-bold uppercase text-[9px] ${isInclusiveInput ? 'text-rose-400' : 'text-blue-400'}`}>
                {isInclusiveInput ? '13% Inclusive' : 'Tax Exclusive'}
              </span>
            </label>
            <div className="grid grid-cols-2 gap-1 bg-[#080808] p-0.5 rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() => setIsInclusiveInput(true)}
                className={`py-1 rounded text-[9px] font-bold uppercase transition-all text-center ${
                  isInclusiveInput ? 'bg-white/10 text-white shadow-xs' : 'text-white/40 hover:text-white/60'
                }`}
              >
                Inclusive
              </button>
              <button
                type="button"
                onClick={() => setIsInclusiveInput(false)}
                className={`py-1 rounded text-[9px] font-bold uppercase transition-all text-center ${
                  !isInclusiveInput ? 'bg-white/10 text-white shadow-xs' : 'text-white/40 hover:text-white/60'
                }`}
              >
                Exclusive
              </button>
            </div>
          </div>

          {/* Cost Price */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-[10px] font-extrabold text-white/40 uppercase block">
              {isInclusiveInput ? 'Sales Cost (Rs)' : 'Unit Price (Rs)'}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder={isInclusiveInput ? '1080' : '955.75'}
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              className="w-full text-sm font-mono border border-white/10 rounded-lg px-2.5 py-1.5 bg-[#080808] text-white focus:bg-[#0e0e0e] focus:border-rose-500 outline-hidden transition-all"
            />
          </div>

          {/* Quantity */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-[10px] font-extrabold text-white/40 uppercase block">Qty</label>
            <div className="flex h-[34px] items-center border border-white/10 rounded-lg bg-[#080808] overflow-hidden focus-within:border-rose-500 transition-all">
              <button
                type="button"
                onClick={() => setQtyInput(Math.max(1, qtyInput - 1))}
                className="px-2.5 h-full text-white/50 hover:bg-white/5 hover:text-white font-bold transition-all text-sm select-none border-r border-white/5"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                value={qtyInput}
                onChange={(e) => setQtyInput(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full text-sm font-mono h-full bg-transparent text-white outline-hidden text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                onClick={() => setQtyInput(qtyInput + 1)}
                className="px-2.5 h-full text-white/50 hover:bg-white/5 hover:text-white font-bold transition-all text-sm select-none border-l border-white/5"
              >
                +
              </button>
            </div>
          </div>

          {/* Add action */}
          <div className="md:col-span-1">
            <button
              type="submit"
              disabled={!descInput.trim() || !priceInput}
              className="w-full h-[34px] flex items-center justify-center bg-rose-950 border border-white/10 hover:bg-rose-900 text-white rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed text-xs font-bold"
            >
              Add
            </button>
          </div>
        </div>
      </form>

      {/* SECTION 4: Active Items Table on Billing side */}
      <div className="bg-[#0c0c0c] rounded-xl border border-white/10 p-5 space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-white/5">
          <div className="flex items-center gap-1.5">
            <span className="p-1 bg-white/5 text-rose-400 rounded-md">
              <ReceiptText size={16} />
            </span>
            <h3 className="text-xs font-extrabold text-white uppercase tracking-[0.15em]">Active Table Items ({invoice.items.length})</h3>
          </div>
          {invoice.items.length > 0 && (
            <button
              onClick={() => setInvoice(prev => ({ ...prev, items: [] }))}
              className="text-[10px] text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1"
            >
              <RotateCcw size={12} />
              Clear items
            </button>
          )}
        </div>

        {invoice.items.length === 0 ? (
          <div className="text-center py-8 px-4 border border-dashed border-white/10 rounded-xl bg-[#080808]/40">
            <HelpCircle size={28} className="mx-auto text-white/20 stroke-1" />
            <p className="text-xs font-semibold text-white/40 mt-2">No items added to bill yet.</p>
            <p className="text-[10px] text-white/30 max-w-[240px] mx-auto mt-1">Use standard presets above or add custom gas repair parts to fill the invoice.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {invoice.items.map((item, index) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3 gap-2 sm:gap-4 bg-[#080808]/70 border border-white/5 rounded-lg text-xs"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white break-words uppercase">
                      {index + 1}. {item.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-white/40 text-[10px]">
                      <span>Type: {item.isInclusive ? 'Inclusive' : 'Exclusive'}</span>
                      <span className="font-mono text-emerald-400/80">Rate: Rs.{item.inputPrice.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 border-t border-white/5 sm:border-t-0 pt-2 sm:pt-0">
                    {/* QTY stepper */}
                    <div className="flex items-center border border-white/10 rounded-md bg-[#050505] overflow-hidden shadow-xs">
                      <button
                        type="button"
                        onClick={() => updateItemQty(item.id, item.qty - 1)}
                        className="px-2 py-0.5 text-white/50 hover:bg-white/10 font-bold transition-all text-sm"
                      >
                        -
                      </button>
                      <span className="px-2 font-mono font-bold text-emerald-400">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateItemQty(item.id, item.qty + 1)}
                        className="px-2 py-0.5 text-white/50 hover:bg-white/10 font-bold transition-all text-sm"
                      >
                        +
                      </button>
                    </div>

                    {/* Price editor preview */}
                    <div className="w-24 text-right">
                      <p className="font-mono font-extrabold text-[#e0e0e0]">
                        Rs. {(item.inputPrice * item.qty).toFixed(2)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1 px-1.5 text-white/40 hover:text-white hover:bg-white/5 rounded transition-all shrink-0"
                      title="Delete item"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Discount Control Block */}
            <div className="pt-3 border-t border-white/5 space-y-2">
              <span className="text-[10px] font-extrabold text-white/40 uppercase tracking-widest block">Apply Bill Discount</span>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <div className="md:col-span-5 grid grid-cols-2 gap-1 bg-[#080808] p-0.5 rounded-lg border border-white/10">
                  <button
                    type="button"
                    onClick={() => setInvoice(prev => ({ ...prev, discountType: 'fixed' }))}
                    className={`py-1 rounded text-[9px] font-bold uppercase transition-all text-center ${
                      invoice.discountType === 'fixed' ? 'bg-white/10 text-white shadow-xs' : 'text-white/40 hover:text-white/60'
                    }`}
                  >
                    Rs Fixed
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvoice(prev => ({ ...prev, discountType: 'percent' }))}
                    className={`py-1 rounded text-[9px] font-bold uppercase transition-all text-center ${
                      invoice.discountType === 'percent' ? 'bg-white/10 text-white shadow-xs' : 'text-white/40 hover:text-white/60'
                    }`}
                  >
                    % Percent
                  </button>
                </div>

                <div className="md:col-span-7 flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Enter discount"
                    value={invoice.discountValue || ''}
                    onChange={(e) => setInvoice(prev => ({ ...prev, discountValue: Math.max(0, parseFloat(e.target.value) || 0) }))}
                    className="w-full text-xs font-mono border border-white/10 rounded-lg px-2 py-1.5 bg-[#080808] text-white focus:bg-[#0e0e0e] focus:border-rose-500 outline-hidden transition-all text-right"
                  />
                  {invoice.discountValue > 0 && (
                    <button
                      onClick={() => setInvoice(prev => ({ ...prev, discountValue: 0 }))}
                      className="text-[10px] text-rose-400 hover:underline font-bold shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 5: Core Operations & Printer Actions */}
      <div className="grid grid-cols-2 gap-3 pb-2">
        <button
          onClick={onReset}
          className="py-2.5 px-4 rounded-xl text-xs font-bold border border-white/10 bg-white/5 hover:bg-white/10 text-white transition-all shadow-xs flex items-center justify-center gap-2"
        >
          <RotateCcw size={15} />
          Reset Machine
        </button>

        <button
          onClick={onSave}
          disabled={invoice.items.length === 0}
          className="py-2.5 px-4 rounded-xl text-xs font-bold bg-[#111111] border border-white/10 hover:bg-[#151515] text-white transition-all shadow-xs disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Save size={15} />
          Save to Ledger
        </button>

        <button
          onClick={onPrint}
          disabled={invoice.items.length === 0}
          className="col-span-2 py-3 px-6 rounded-xl text-sm font-black bg-rose-950 border border-white/10 hover:bg-rose-900 text-white tracking-wider uppercase transition-all shadow-[0_4px_12px_rgba(244,63,94,0.12)] hover:shadow-[0_4px_16px_rgba(244,63,94,0.2)] transform active:scale-[0.99] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Printer size={18} className="text-pink-200" />
          Print Shree Krishna Tax Invoice
        </button>
      </div>
    </div>
  );
}
