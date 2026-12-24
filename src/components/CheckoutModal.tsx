import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Banknote,
  Check,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  History,
  MapPin,
  MessageCircle,
  QrCode,
  RotateCcw,
  Store,
  Ticket,
  Truck,
  X,
} from 'lucide-react';
import { KHANTAKO_INFO, formatRupiah } from '../data/menuData';
import { KHANTAKO_BRANCHES, type PaymentMethod, useCart } from '../context/CartContext';
import { summarizeSlots } from './builder/builderConfig';

const PICKUP_SLOTS = ['Secepatnya (~10–15 mnt)', '30 Menit Lagi', '1 Jam Lagi', 'Sore / Malam Nanti'];

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; icon: typeof QrCode }[] = [
  { id: 'qris', label: 'QRIS', icon: QrCode },
  { id: 'cash', label: 'Tunai di Booth', icon: Banknote },
  { id: 'transfer', label: 'Transfer Bank', icon: CreditCard },
];

function generateOrderCode(): string {
  const num = Math.floor(100 + Math.random() * 899);
  return `KTK-${num}`;
}

export const CheckoutModal: React.FC = () => {
  const {
    items,
    subtotal,
    discount,
    total,
    estimatedPrepMinutes,
    orderMode,
    setOrderMode,
    selectedBranchId,
    setSelectedBranchId,
    paymentMethod,
    setPaymentMethod,
    appliedPromo,
    splitCount,
    orderHistory,
    saveOrderToHistory,
    reorderFromHistory,
    isCheckoutOpen,
    setIsCheckoutOpen,
    showToast,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [address, setAddress] = useState('');
  const [extraNote, setExtraNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [activeOrderCode, setActiveOrderCode] = useState<string>(() => generateOrderCode());
  const [ticketSaved, setTicketSaved] = useState(false);

  const selectedBranch =
    KHANTAKO_BRANCHES.find((b) => b.id === selectedBranchId) ?? KHANTAKO_BRANCHES[0];
  const paymentLabel =
    PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label ?? 'QRIS';

  const formattedMessage = useMemo(() => {
    const lines = [
      `Halo *KHANTAKO*! Saya mau pesan lewat website:`,
      `*Kode Antrean: #${activeOrderCode}*`,
      ``,
      `Cabang: ${selectedBranch.name}`,
      `Nama: ${customerName.trim() || '(Belum diisi)'}`,
      `Metode: ${orderMode === 'pickup' ? `Ambil di Booth (${pickupSlot})` : `Delivery / Antar`}`,
      `Pembayaran: ${paymentLabel}`,
    ];
    if (orderMode === 'delivery') {
      lines.push(`Alamat: ${address.trim() || '(Belum diisi)'}`);
    }
    lines.push(``, `*Daftar Pesanan:*`);
    items.forEach((item, idx) => {
      if (item.boxDetails) {
        const slotSummary = summarizeSlots(item.boxDetails.slots);
        const detailLines = [`   _Isian: ${slotSummary}_`];
        if (item.boxDetails.sauces.length > 0) {
          detailLines.push(`   _Saus: ${item.boxDetails.sauces.join(', ')}_`);
        }
        if (item.boxDetails.toppings.length > 0) {
          detailLines.push(`   _Topping: ${item.boxDetails.toppings.join(', ')}_`);
        }
        lines.push(
          `${idx + 1}. [${item.boxDetails.orderLabel}] ${item.name} (${item.variantLabel}) ×${
            item.qty
          } = ${formatRupiah(item.price * item.qty)}\n${detailLines.join('\n')}`
        );
      } else {
        lines.push(
          `${idx + 1}. ${item.name} (${item.variantLabel}) ×${item.qty} = ${formatRupiah(
            item.price * item.qty
          )}${item.note ? `\n   _Catatan: ${item.note}_` : ''}`
        );
      }
    });
    lines.push(``, `Subtotal: ${formatRupiah(subtotal)}`);
    if (appliedPromo && discount > 0) {
      lines.push(`Promo (${appliedPromo.code}): -${formatRupiah(discount)}`);
    }
    lines.push(`*Total Bayar: ${formatRupiah(total)}*`);
    if (splitCount > 1) {
      lines.push(
        `_(Patungan ${splitCount} orang: ${formatRupiah(Math.ceil(total / splitCount))}/org)_`
      );
    }
    if (extraNote.trim()) {
      lines.push(``, `Catatan Tambahan: ${extraNote.trim()}`);
    }
    lines.push(``, `Estimasi siap ~${estimatedPrepMinutes} menit. Terima kasih!`);
    return lines.join('\n');
  }, [
    activeOrderCode,
    selectedBranch.name,
    customerName,
    orderMode,
    pickupSlot,
    paymentLabel,
    address,
    items,
    subtotal,
    appliedPromo,
    discount,
    total,
    splitCount,
    extraNote,
    estimatedPrepMinutes,
  ]);

  const handleConfirmOrder = () => {
    saveOrderToHistory(activeOrderCode);
    setTicketSaved(true);
    showToast(`Tiket antrean #${activeOrderCode} tersimpan di riwayat!`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      handleConfirmOrder();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Gagal menyalin otomatis, silakan klik tombol WhatsApp.');
    }
  };

  const whatsappUrl = `https://wa.me/${KHANTAKO_INFO.whatsappNumber}?text=${encodeURIComponent(
    formattedMessage
  )}`;

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCheckoutOpen(false)}
            className="absolute inset-0 bg-[#161412]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-[#FFFDF9] p-6 text-[#161412] shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#161412]/10 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAA221]/20 px-3 py-1 text-[10px] font-extrabold tracking-widest text-[#9A6300] uppercase">
                    <MessageCircle className="h-3.5 w-3.5" />
                    PRE-ORDER WHATSAPP
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#161412] px-3 py-1 font-mono-receipt text-[10px] font-bold text-[#F7BE38]">
                    <Ticket className="h-3 w-3" />#{activeOrderCode}
                  </span>
                </div>
                <h3 className="font-display mt-1.5 text-3xl tracking-wide">
                  KONFIRMASI PESANANMU
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCheckoutOpen(false);
                  if (ticketSaved) {
                    setActiveOrderCode(generateOrderCode());
                    setTicketSaved(false);
                  }
                }}
                aria-label="Tutup modal"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F6EFE2] text-[#161412] hover:bg-[#161412] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-display text-2xl">NAMPANMU MASIH KOSONG</p>
                <p className="mt-1 text-sm text-[#161412]/65">
                  Tambahkan menu favoritmu dulu di Menu Signature, Buku Menu, atau Rakit Nampan!
                </p>
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(false)}
                  className="mt-5 rounded-full bg-[#161412] px-6 py-2.5 text-xs font-bold text-[#F7BE38]"
                >
                  Pilih Menu Sekarang
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {/* 1. Branch Selector (3 real Jawa Barat branches!) */}
                <div>
                  <label
                    htmlFor="checkout-branch"
                    className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#161412]/70 uppercase"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#C92A2A]" />
                    Pilih Cabang Khantako (Jawa Barat)
                  </label>
                  <select
                    id="checkout-branch"
                    name="branch"
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#161412]/15 bg-[#F6EFE2]/60 px-3.5 py-2.5 text-xs font-bold text-[#161412] focus:border-[#EAA221] focus:outline-none"
                  >
                    {KHANTAKO_BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.hours})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Order Mode Toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderMode('pickup')}
                    className={`flex items-center justify-center gap-2 rounded-2xl border p-2.5 text-xs font-bold transition ${
                      orderMode === 'pickup'
                        ? 'border-[#161412] bg-[#161412] text-[#F7BE38]'
                        : 'border-[#161412]/15 bg-[#F6EFE2]/60 text-[#161412]/75'
                    }`}
                  >
                    <Store className="h-4 w-4" />
                    Ambil di Booth
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderMode('delivery')}
                    className={`flex items-center justify-center gap-2 rounded-2xl border p-2.5 text-xs font-bold transition ${
                      orderMode === 'delivery'
                        ? 'border-[#161412] bg-[#161412] text-[#F7BE38]'
                        : 'border-[#161412]/15 bg-[#F6EFE2]/60 text-[#161412]/75'
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    Antar / Delivery
                  </button>
                </div>

                {/* 3. Payment Method Selector (QRIS / Tunai / Transfer) */}
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-[#161412]/70 uppercase">
                    Metode Pembayaran
                  </span>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const isSel = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-bold transition ${
                            isSel
                              ? 'border-[#C92A2A] bg-[#C92A2A] text-white shadow-sm'
                              : 'border-[#161412]/15 bg-[#F6EFE2]/50 text-[#161412]/80 hover:border-[#EAA221]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Customer Details */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="text-[11px] font-bold tracking-wider text-[#161412]/70 uppercase"
                    >
                      Nama Pemesan
                    </label>
                    <input
                      id="checkout-name"
                      name="customerName"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Bima / Rara"
                      className="mt-1 w-full rounded-xl border border-[#161412]/15 bg-[#F6EFE2]/50 px-3.5 py-2 text-sm focus:border-[#EAA221] focus:outline-none"
                    />
                  </div>

                  {orderMode === 'pickup' ? (
                    <div>
                      <label
                        htmlFor="checkout-slot"
                        className="text-[11px] font-bold tracking-wider text-[#161412]/70 uppercase"
                      >
                        Waktu Ambil
                      </label>
                      <select
                        id="checkout-slot"
                        name="pickupSlot"
                        value={pickupSlot}
                        onChange={(e) => setPickupSlot(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#161412]/15 bg-[#F6EFE2]/50 px-3.5 py-2 text-sm focus:border-[#EAA221] focus:outline-none"
                      >
                        {PICKUP_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="text-[11px] font-bold tracking-wider text-[#161412]/70 uppercase"
                      >
                        Alamat Antar
                      </label>
                      <input
                        id="checkout-address"
                        name="address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Nama jalan / kos / patokan"
                        className="mt-1 w-full rounded-xl border border-[#161412]/15 bg-[#F6EFE2]/50 px-3.5 py-2 text-sm focus:border-[#EAA221] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-note"
                    className="text-[11px] font-bold tracking-wider text-[#161412]/70 uppercase"
                  >
                    Catatan Tambahan (Opsional)
                  </label>
                  <input
                    id="checkout-note"
                    name="extraNote"
                    type="text"
                    value={extraNote}
                    onChange={(e) => setExtraNote(e.target.value)}
                    placeholder="Mis. Saus dipisah, tambah sumpit, dll."
                    className="mt-1 w-full rounded-xl border border-[#161412]/15 bg-[#F6EFE2]/50 px-3.5 py-2 text-sm focus:border-[#EAA221] focus:outline-none"
                  />
                </div>

                {/* Live WhatsApp Message Preview */}
                <div className="rounded-2xl bg-[#161412] p-4 text-[#E9DEC9]">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono-receipt text-[10px] font-bold tracking-widest text-[#F7BE38] uppercase">
                      PREVIEW PESAN WHATSAPP OTOMATIS
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                      <Clock className="h-3 w-3" />~{estimatedPrepMinutes} mnt
                    </span>
                  </div>
                  <pre className="font-mono-receipt max-h-36 overflow-y-auto whitespace-pre-wrap text-[11px] leading-relaxed text-[#FFFDF9]/90">
                    {formattedMessage}
                  </pre>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center justify-center gap-2 rounded-full border border-[#161412]/20 bg-[#F6EFE2] px-5 py-3 text-xs font-extrabold text-[#161412] transition hover:bg-[#E9DEC9]"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copied ? 'TERSALIN!' : 'SALIN FORMAT'}
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={handleConfirmOrder}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    KIRIM KE WHATSAPP ({formatRupiah(total)})
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                {/* Saved Digital Ticket Confirmation + Order History (1-Click Reorder!) */}
                {orderHistory.length > 0 && (
                  <div className="rounded-2xl border border-[#161412]/10 bg-[#F6EFE2]/65 p-3.5">
                    <p className="flex items-center gap-1.5 font-mono-receipt text-[10px] font-bold tracking-wider text-[#161412]/70 uppercase">
                      <History className="h-3.5 w-3.5 text-[#C92A2A]" />
                      RIWAYAT TIKET PESANAN TERAKHIR
                    </p>
                    <div className="mt-2 space-y-2">
                      {orderHistory.slice(0, 2).map((hist) => (
                        <div
                          key={hist.orderCode}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFDF9] px-3 py-2 text-xs shadow-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-mono-receipt font-extrabold text-[#C92A2A]">
                              #{hist.orderCode}{' '}
                              <span className="font-sans font-semibold text-[#161412]/70">
                                • {hist.createdAt} • {formatRupiah(hist.total)}
                              </span>
                            </p>
                            <p className="truncate text-[10px] text-[#161412]/60">
                              {hist.branchName} ({hist.items.length} menu)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => reorderFromHistory(hist)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#161412] px-3 py-1 text-[10px] font-bold text-[#F7BE38] hover:bg-[#EAA221] hover:text-[#161412]"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Pesan Lagi
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
