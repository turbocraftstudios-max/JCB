import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppBillText, buildWhatsAppUrl } from '../lib/calculator';
import type { CustomerEntry } from '../types';

interface WhatsAppPreviewModalProps {
  customer: CustomerEntry;
  onClose: () => void;
  onTapSound: () => void;
}

export function WhatsAppPreviewModal({
  customer,
  onClose,
  onTapSound,
}: WhatsAppPreviewModalProps) {
  const [copied, setCopied] = useState(false);

  const billText = buildWhatsAppBillText(customer);
  const waUrl = buildWhatsAppUrl(customer);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCopy = async () => {
    onTapSound();
    try {
      await navigator.clipboard.writeText(billText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl shadow-xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 bg-slate-300 rounded-full mx-auto mt-2.5" />

        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="wa-modal-title" className="font-display text-base font-bold text-slate-900 truncate">
                WhatsApp Bill Receipt
              </h2>
              <p className="text-xs text-slate-500 truncate">
                {customer.phone ? `To ${customer.name} (${customer.phone})` : `For ${customer.name}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp receipt"
            className="w-10 h-10 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <pre
            data-testid="whatsapp-receipt-text"
            className="text-xs sm:text-sm leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-4 whitespace-pre-wrap font-sans tabular-nums"
          >
            {billText}
          </pre>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Bill'}
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onTapSound}
              className="min-h-[44px] px-4 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              Open WhatsApp
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
