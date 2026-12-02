import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  MessageCircle,
  Check,
  ShieldCheck,
  Truck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  CatalogProduct,
  buildWhatsAppQuoteUrl,
} from '../lib/quoteEngine';

interface ProductModalProps {
  product: CatalogProduct | null;
  onClose: () => void;
  onAddToQuote: (product: CatalogProduct, qty: number) => void;
}

export default function ProductModal({
  product,
  onClose,
  onAddToQuote,
}: ProductModalProps) {
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list =
      product.images && product.images.length > 0
        ? product.images.filter(Boolean).slice(0, 3)
        : [product.image];
    return list.length > 0 ? list : [product.image];
  }, [product]);

  useEffect(() => {
    setQty(1);
    setAddedFeedback(false);
    setActiveImageIdx(0);
  }, [product?.slug]);

  useEffect(() => {
    if (!product) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (gallery.length > 1 && e.key === 'ArrowRight') {
        setActiveImageIdx(prev => (prev + 1) % gallery.length);
      }
      if (gallery.length > 1 && e.key === 'ArrowLeft') {
        setActiveImageIdx(prev => (prev - 1 + gallery.length) % gallery.length);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose, gallery.length]);

  if (!product) return null;

  const safeImageIdx = Math.min(activeImageIdx, Math.max(0, gallery.length - 1));
  const currentImage = gallery[safeImageIdx] || product.image;
  const directWhatsAppUrl = buildWhatsAppQuoteUrl([{ product, quantity: qty }]);

  function handleAdd() {
    if (!product) return;
    onAddToQuote(product, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 bg-ink-950/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="bg-white w-full sm:max-w-3xl max-h-[92vh] rounded-t-[16px] sm:rounded-[16px] overflow-hidden shadow-[0_16px_48px_rgba(0,0,0,0.2)] flex flex-col animate-enter"
      >
        <div className="px-6 py-4 border-b border-ink-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-ink-500 min-w-0 flex-wrap">
            <span className="truncate">{product.categoryLabel}</span>
            {product.itemCode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-medium text-brand-700 bg-brand-50 border border-brand-500/20 px-2 py-0.5 rounded-[4px] shrink-0">
                  Cód. {product.itemCode}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono text-ink-700 bg-ink-100 px-2 py-0.5 rounded-[4px] shrink-0">
              {product.specs}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="w-8 h-8 rounded-[8px] text-ink-500 hover:text-ink-900 hover:bg-ink-100 flex items-center justify-center transition-colors shrink-0"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Image gallery (up to 3 photos) */}
            <div className="space-y-3">
              <div className="relative bg-ink-50 border border-ink-200 rounded-[12px] aspect-square p-6 flex items-center justify-center overflow-hidden">
                <img
                  src={currentImage}
                  alt={`${product.title}${gallery.length > 1 ? ` — foto ${safeImageIdx + 1} de ${gallery.length}` : ''}`}
                  className="max-h-full max-w-full object-contain"
                />
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx(prev => (prev - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="Foto anterior"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-ink-200 text-ink-700 shadow-sm flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft size={18} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveImageIdx(prev => (prev + 1) % gallery.length)}
                      aria-label="Próxima foto"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-ink-200 text-ink-700 shadow-sm flex items-center justify-center transition-colors"
                    >
                      <ChevronRight size={18} strokeWidth={1.75} />
                    </button>
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full bg-ink-900/75 text-white font-mono text-[11px] tabular-nums">
                      {safeImageIdx + 1} / {gallery.length}
                    </span>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-3 gap-2.5">
                  {gallery.map((imgUrl, idx) => {
                    const isActive = idx === safeImageIdx;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`Ver foto ${idx + 1} de ${gallery.length}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={`aspect-square rounded-[10px] bg-ink-50 border p-2 flex items-center justify-center overflow-hidden transition-all ${
                          isActive
                            ? 'border-brand-500 ring-2 ring-brand-500/20 bg-white'
                            : 'border-ink-200 hover:border-ink-400 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.title} — miniatura ${idx + 1}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="space-y-4">
              {product.brand && (
                <p className="font-mono text-xs text-ink-500">Linha {product.brand}</p>
              )}
              <h2
                id="product-modal-title"
                className="text-xl sm:text-2xl font-medium text-ink-900 leading-snug"
              >
                {product.title}
              </h2>

              <div className="py-3 border-y border-ink-200">
                <p
                  className={`text-2xl font-medium tabular-nums ${
                    product.price !== null ? 'text-ink-900' : 'text-brand-600'
                  }`}
                >
                  {product.priceLabel}
                </p>
                <p className="text-xs text-ink-500 mt-1 tabular-nums">{product.installments}</p>
              </div>

              <p className="text-sm text-ink-600 leading-relaxed">{product.description}</p>

              {/* Quantity selector */}
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs font-medium text-ink-600">Quantidade</span>
                <div className="inline-flex items-center border border-ink-200 rounded-[8px] bg-white">
                  <button
                    type="button"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="w-9 h-9 flex items-center justify-center text-ink-600 hover:bg-ink-100 rounded-l-[8px] transition-colors"
                  >
                    <Minus size={14} strokeWidth={1.5} />
                  </button>
                  <span className="w-10 text-center font-mono text-sm tabular-nums text-ink-900">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(q => q + 1)}
                    aria-label="Aumentar quantidade"
                    className="w-9 h-9 flex items-center justify-center text-ink-600 hover:bg-ink-100 rounded-r-[8px] transition-colors"
                  >
                    <Plus size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="w-full h-11 px-4 rounded-[10px] bg-brand-500 hover:bg-brand-600 active:scale-[0.98] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-[background-color,transform]"
                >
                  {addedFeedback ? <Check size={16} strokeWidth={1.75} /> : <Plus size={16} strokeWidth={1.75} />}
                  {addedFeedback ? 'Adicionado à cotação' : 'Adicionar à lista de cotação'}
                </button>

                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full h-11 px-4 rounded-[10px] border border-ink-200 bg-ink-50 hover:bg-ink-100 text-ink-900 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle size={16} strokeWidth={1.5} />
                  Cotar este item direto no WhatsApp
                </a>
              </div>

              <div className="pt-3 border-t border-ink-100 space-y-2 text-xs text-ink-500">
                <div className="flex items-center gap-2">
                  <Truck size={15} strokeWidth={1.5} className="text-ink-400 shrink-0" />
                  <span>Entrega para todo o Brasil com suporte técnico Refrimaq</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={15} strokeWidth={1.5} className="text-ink-400 shrink-0" />
                  <span>Equipamento original com garantia e peças de reposição</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
