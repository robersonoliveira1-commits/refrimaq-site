import { Check, CheckCircle2, Copy, MessageCircle } from 'lucide-react';
import { ServiceVisitSubmissionResult } from '../../lib/serviceVisitEngine';

interface ServiceVisitStepConfirmationProps {
  result: ServiceVisitSubmissionResult;
  copiedSummary: boolean;
  onCopySummary: () => void;
  onResetNew: () => void;
}

export default function ServiceVisitStepConfirmation({
  result,
  copiedSummary,
  onCopySummary,
  onResetNew,
}: ServiceVisitStepConfirmationProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3.5 p-4 rounded-[12px] bg-emerald-50 border border-emerald-200">
        <CheckCircle2 size={22} strokeWidth={1.75} className="text-emerald-700 shrink-0 mt-0.5" />
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-emerald-950">
              {result.savedToDatabase
                ? 'Solicitação registrada no sistema Refrimaq'
                : 'Triagem técnica pronta para envio'}
            </p>
            <span className="font-mono text-xs px-2 py-0.5 rounded-[5px] bg-white border border-emerald-300 text-emerald-900 tabular-nums">
              {result.protocolCode}
            </span>
          </div>
          <p className="text-xs text-emerald-800 leading-relaxed">
            {result.savedToDatabase
              ? 'Nossa equipe técnica já recebeu seus dados. Clique abaixo para confirmar pelo WhatsApp e agilizar o horário da visita.'
              : result.warning ??
                'Clique no botão abaixo para enviar a ficha completa direto para o WhatsApp técnico da Refrimaq.'}
          </p>
        </div>
      </div>

      <div className="bg-ink-50 border border-ink-200 rounded-[12px] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-ink-500">Resumo da triagem técnica</span>
          <button
            type="button"
            onClick={onCopySummary}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-600 hover:text-brand-600 transition-colors"
          >
            {copiedSummary ? (
              <>
                <Check size={13} strokeWidth={2} />
                Copiado
              </>
            ) : (
              <>
                <Copy size={13} strokeWidth={1.5} />
                Copiar resumo
              </>
            )}
          </button>
        </div>
        <pre className="whitespace-pre-wrap font-sans text-xs sm:text-[13px] text-ink-800 leading-relaxed bg-white border border-ink-200 rounded-[8px] p-3.5">
          {result.summaryText}
        </pre>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <a
          href={result.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="flex-1 h-12 px-5 rounded-[10px] bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle size={18} strokeWidth={1.75} />
          Enviar confirmação no WhatsApp
        </a>
        <button
          type="button"
          onClick={onResetNew}
          className="h-12 px-4 rounded-[10px] bg-white hover:bg-ink-100 border border-ink-200 text-ink-700 text-sm font-medium transition-colors"
        >
          Novo chamado
        </button>
      </div>
    </div>
  );
}
