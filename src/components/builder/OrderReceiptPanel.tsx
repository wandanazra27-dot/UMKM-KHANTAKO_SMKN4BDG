import React from 'react';
import {
  ArrowRight,
  Edit3,
  Minus,
  Plus,
  Store,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import { formatRupiah } from '../../data/menuData';
import { KHANTAKO_BRANCHES, useCart, type CartItem } from '../../context/CartContext';
import { KhantakoLogo } from '../KhantakoLogo';
import { summarizeSlots } from './builderConfig';

interface OrderReceiptPanelProps {
  onEditBoxOrder?: (item: CartItem) => void;
}

export const OrderReceiptPanel: React.FC<OrderReceiptPanelProps> = ({ onEditBoxOrder }) => {
  const {
    items,
    subtotal,
    total,
    orderMode,
    setOrderMode,
    selectedBranchId,
    splitCount,
    setSplitCount,
    updateQty,
    removeItem,
    setIsCheckoutOpen,
  } = useCart();

  const perPerson = splitCount > 1 ? Math.ceil(total / splitCount) : total;
  const selectedBranch =
    KHANTAKO_BRANCHES.find((b) => b.id === selectedBranchId) ?? KHANTAKO_BRANCHES[0];

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex h-full flex-col drop-shadow-[0_18px_35px_rgba(22,20,18,0.14)]">
        {/* Top zigzag paper edge */}
        <div className="receipt-edge-top h-3.5 w-full shrink-0" />

        <div className="flex min-h-0 flex-1 flex-col bg-[#FFFDF9] px-5 py-5 text-[#161412] sm:px-6">
          {/* Receipt Header */}
          <div className="border-b-2 border-dashed border-[#161412]/20 pb-4 text-center">
            <div className="mx-auto mb-1 flex justify-center">
              <KhantakoLogo className="h-14 w-auto" />
            </div>
            <p className="font-mono-receipt text-[10px] font-bold tracking-[0.26em] text-[#C92A2A] uppercase">
              STRUK JAJAN LIVE
            </p>
            <p className="font-mono-receipt text-[11px] text-[#161412]/60">
              @khantako_takoyaki • {selectedBranch.whatsappDisplay}
            </p>

            {/* Order Mode Toggle: Pick-up vs Delivery */}
            <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#F6EFE2] p-1">
              <button
                type="button"
                onClick={() => setOrderMode('pickup')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition ${
                  orderMode === 'pickup'
                    ? 'bg-[#161412] text-[#F7BE38] shadow-sm'
                    : 'text-[#161412]/70 hover:text-[#161412]'
                }`}
              >
                <Store className="h-3.5 w-3.5" />
                Ambil di Lapak
              </button>
              <button
                type="button"
                onClick={() => setOrderMode('delivery')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition ${
                  orderMode === 'delivery'
                    ? 'bg-[#161412] text-[#F7BE38] shadow-sm'
                    : 'text-[#161412]/70 hover:text-[#161412]'
                }`}
              >
                <Truck className="h-3.5 w-3.5" />
                Antar / Delivery
              </button>
            </div>
          </div>

          {/* Itemized List */}
          <div className="menu-scroll my-4 min-h-[120px] flex-1 space-y-3 overflow-y-auto pr-1">
            {items.length === 0 ? (
              <p className="font-mono-receipt py-6 text-center text-xs text-[#161412]/50">
                — Belum ada item di struk —
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.key}
                  className="flex items-start justify-between gap-2 border-b border-dotted border-[#161412]/15 pb-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    {item.boxDetails && (
                      <span className="font-mono-receipt mb-0.5 inline-block rounded bg-[#161412] px-1.5 py-0.5 text-[9px] font-bold text-[#F7BE38]">
                        {item.boxDetails.orderLabel}
                      </span>
                    )}
                    <p className="font-bold text-[#161412]">
                      {item.name}{' '}
                      <span className="font-normal text-[#161412]/65">({item.variantLabel})</span>
                    </p>

                    {/* Detailed snapshot for custom visual box builder orders */}
                    {item.boxDetails ? (
                      <div className="font-mono-receipt mt-0.5 space-y-0.5 text-[10px] leading-snug text-[#161412]/75">
                        <p className="text-[#C92A2A]">
                          • Isian: {summarizeSlots(item.boxDetails.slots)}
                        </p>
                        {item.boxDetails.sauces.length > 0 && (
                          <p>• Saus: {item.boxDetails.sauces.join(', ')}</p>
                        )}
                        {item.boxDetails.toppings.length > 0 && (
                          <p>• Topping: {item.boxDetails.toppings.join(', ')}</p>
                        )}
                      </div>
                    ) : (
                      item.note && (
                        <p className="font-mono-receipt mt-0.5 text-[10px] text-[#C92A2A]">
                          * {item.note}
                        </p>
                      )
                    )}

                    <div className="mt-1.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, -1)}
                        aria-label="Kurangi"
                        className="flex h-5 w-5 items-center justify-center rounded bg-[#F6EFE2] text-[#161412] hover:bg-[#EAA221]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono-receipt w-5 text-center font-bold">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, 1)}
                        aria-label="Tambah"
                        className="flex h-5 w-5 items-center justify-center rounded bg-[#F6EFE2] text-[#161412] hover:bg-[#EAA221]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      {item.boxDetails && onEditBoxOrder && (
                        <button
                          type="button"
                          onClick={() => onEditBoxOrder(item)}
                          title="Edit racikan box ini"
                          className="ml-1 inline-flex items-center gap-0.5 rounded bg-[#F6EFE2] px-1.5 py-0.5 text-[9px] font-bold text-[#161412]/75 hover:bg-[#EAA221] hover:text-[#161412]"
                        >
                          <Edit3 className="h-2.5 w-2.5" />
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label="Hapus item"
                        className="ml-auto text-[#161412]/40 hover:text-[#C92A2A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <span className="font-mono-receipt shrink-0 font-bold">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Split Bill / Patungan Calculator */}
          {total > 0 && (
            <div className="mt-3 border-t border-dashed border-[#161412]/20 pt-3">
              <div className="rounded-xl bg-[#F6EFE2]/80 p-3">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#161412]">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#C92A2A]" />
                    Patungan / Split Bill
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setSplitCount(n)}
                        className={`font-mono-receipt h-6 w-6 rounded-md text-[11px] font-bold transition ${
                          splitCount === n
                            ? 'bg-[#161412] text-[#F7BE38]'
                            : 'bg-white text-[#161412]/70 hover:bg-[#EAA221]/40'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                {splitCount > 1 && (
                  <div className="mt-1.5 rounded-lg bg-[#FFFDF9] px-2.5 py-1.5 text-right ring-1 ring-[#161412]/10">
                    <p className="font-mono-receipt text-xs font-extrabold text-[#C92A2A]">
                      Patungan {splitCount} org: {formatRupiah(perPerson)} / orang
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium text-[#161412]/65">
                      {orderMode === 'delivery'
                        ? '[Hanya keterangan patungan • Bayar via chat WA / saat terima]'
                        : '[Hanya keterangan patungan • Bayar di kasir]'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Totals */}
          <div className="mt-4 space-y-1.5 border-t-2 border-dashed border-[#161412]/25 pt-3 text-xs">
            <div className="flex justify-between text-[#161412]/70">
              <span>Subtotal</span>
              <span className="font-mono-receipt">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="font-display text-xl tracking-wide">ESTIMASI TOTAL</span>
                <p className="text-[10px] font-semibold text-[#161412]/55">
                  {orderMode === 'delivery'
                    ? 'Harga asli lapak • [Bayar via chat WA / saat terima]'
                    : 'Harga asli lapak • [Bayar di kasir]'}
                </p>
              </div>
              <span className="font-mono-receipt text-xl font-extrabold text-[#C92A2A]">
                {formatRupiah(total)}
              </span>
            </div>
          </div>

          {/* Primary Checkout CTA */}
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => setIsCheckoutOpen(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#EAA221] py-3.5 text-xs font-extrabold tracking-wider text-[#161412] uppercase shadow-lg transition hover:bg-[#161412] hover:text-[#F7BE38] disabled:cursor-not-allowed disabled:opacity-40"
          >
            LANJUT PESAN VIA WHATSAPP
            <ArrowRight className="h-4 w-4" />
          </button>

          {/* Decorative Barcode Strip */}
          <div className="mt-5 flex flex-col items-center opacity-70">
            <div className="flex h-8 w-full max-w-[220px] items-stretch justify-between gap-[2px]">
              {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 3].map(
                (w, idx) => (
                  <span key={idx} className="bg-[#161412]" style={{ width: `${w * 2}px` }} />
                )
              )}
            </div>
            <span className="font-mono-receipt mt-1 text-[9px] tracking-[0.35em] text-[#161412]/60">
              KHANTAKO-2026-ORDER
            </span>
          </div>
        </div>

        {/* Bottom zigzag paper edge */}
        <div className="receipt-edge-bottom h-3.5 w-full shrink-0" />
      </div>
    </div>
  );
};
