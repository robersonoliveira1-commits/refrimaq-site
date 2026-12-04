import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, X } from 'lucide-react';
import {
  ServiceActivityType,
  ServiceVisitDraft,
  ServiceVisitSubmissionResult,
  createInitialVisitDraft,
  getActivityMeta,
  getLocalTodayIso,
  submitServiceVisitRequest,
  validateStep2,
  validateStep3,
} from '../lib/serviceVisitEngine';
import ServiceVisitStepActivity from './service-visit/ServiceVisitStepActivity';
import ServiceVisitStepConfirmation from './service-visit/ServiceVisitStepConfirmation';
import ServiceVisitStepContact from './service-visit/ServiceVisitStepContact';
import ServiceVisitStepDetails from './service-visit/ServiceVisitStepDetails';

interface ServiceVisitModalProps {
  open: boolean;
  initialActivity: ServiceActivityType | null;
  onClose: () => void;
  onViewServicesSection: () => void;
}

type WizardStep = 1 | 2 | 3 | 4;

export default function ServiceVisitModal({
  open,
  initialActivity,
  onClose,
  onViewServicesSection,
}: ServiceVisitModalProps) {
  const [step, setStep] = useState<WizardStep>(1);
  const [draft, setDraft] = useState<ServiceVisitDraft>(() => createInitialVisitDraft('corretivo'));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ServiceVisitSubmissionResult | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Reset wizard state whenever modal opens
  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setSubmitting(false);
    setResult(null);
    setCopiedSummary(false);
    if (initialActivity) {
      setDraft(createInitialVisitDraft(initialActivity));
      setStep(2);
    } else {
      setDraft(createInitialVisitDraft('corretivo'));
      setStep(1);
    }
  }, [open, initialActivity]);

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const activityMeta = getActivityMeta(draft.activity);
  const todayIso = getLocalTodayIso();

  function clearError() {
    setErrorMsg(null);
  }

  function selectActivity(activity: ServiceActivityType) {
    setDraft(prev => ({ ...prev, activity }));
    setErrorMsg(null);
    setStep(2);
  }

  function handleAdvanceFromStep2() {
    const err = validateStep2(draft);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setStep(3);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateStep3(draft.customer);
    if (err) {
      setErrorMsg(err);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    const submission = await submitServiceVisitRequest(draft);
    setSubmitting(false);
    setResult(submission);
    setStep(4);
  }

  async function handleCopySummary() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.summaryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard blocked on non-secure context; ignore gracefully
    }
  }

  function handleResetNew() {
    setDraft(createInitialVisitDraft('corretivo'));
    setResult(null);
    setErrorMsg(null);
    setStep(1);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-ink-950/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-visit-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[94vh] sm:max-h-[90vh] bg-white sm:rounded-[16px] rounded-t-[16px] shadow-[0_24px_64px_rgba(0,0,0,0.28)] border border-ink-200 flex flex-col overflow-hidden animate-enter"
        onClick={e => e.stopPropagation()}
      >
        {/* Dark Graphite Studio Header */}
        <div className="bg-ink-900 text-white px-5 sm:px-6 py-4 sm:py-5 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-[5px] bg-white/10 text-ink-200 border border-white/10 tabular-nums">
                  {step < 4 ? `Etapa ${step} de 3` : 'Solicitação registrada'}
                </span>
                {step >= 2 && step < 4 && (
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-[5px] bg-brand-500/30 text-brand-100 border border-brand-500/40">
                    {activityMeta.shortLabel}
                  </span>
                )}
              </div>
              <h2
                id="service-visit-modal-title"
                className="text-lg sm:text-xl font-medium text-white tracking-[-0.015em] mt-2"
              >
                {step === 1 && 'Agendar visita técnica'}
                {step === 2 && `Triagem · ${activityMeta.label}`}
                {step === 3 && 'Seus dados e preferência de visita'}
                {step === 4 && 'Agendamento pronto para confirmação'}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar agendamento de visita técnica"
              className="w-9 h-9 rounded-[8px] bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-ink-200 hover:text-white transition-colors shrink-0"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>

          {/* Step Progress Bar */}
          {step < 4 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { num: 1, label: '1. Atividade' },
                { num: 2, label: '2. Questionário' },
                { num: 3, label: '3. Seus dados' },
              ].map(item => {
                const active = step === item.num;
                const done = step > item.num;
                return (
                  <div key={item.num} className="space-y-1.5">
                    <div
                      className={`h-1 rounded-full transition-colors ${
                        done ? 'bg-brand-500' : active ? 'bg-white' : 'bg-white/15'
                      }`}
                    />
                    <p
                      className={`text-[11px] font-medium truncate ${
                        active ? 'text-white' : done ? 'text-ink-300' : 'text-ink-500'
                      }`}
                    >
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-[10px] bg-red-50 border border-red-200 text-red-800 text-sm"
            >
              <AlertCircle size={17} strokeWidth={1.75} className="shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === 1 && (
            <ServiceVisitStepActivity
              selectedActivity={draft.activity}
              onSelectActivity={selectActivity}
              onViewServices={() => {
                onClose();
                onViewServicesSection();
              }}
            />
          )}

          {step === 2 && (
            <ServiceVisitStepDetails
              draft={draft}
              setDraft={setDraft}
              onClearError={clearError}
            />
          )}

          {step === 3 && (
            <ServiceVisitStepContact
              draft={draft}
              setDraft={setDraft}
              todayIso={todayIso}
              onSubmit={handleSubmit}
              onClearError={clearError}
            />
          )}

          {step === 4 && result && (
            <ServiceVisitStepConfirmation
              result={result}
              copiedSummary={copiedSummary}
              onCopySummary={handleCopySummary}
              onResetNew={handleResetNew}
            />
          )}
        </div>

        {/* Sticky Footer Navigation (Steps 2 & 3) */}
        {(step === 2 || step === 3) && (
          <div className="px-5 sm:px-6 py-4 bg-ink-50 border-t border-ink-200 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setStep(step === 3 ? 2 : 1);
              }}
              className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-[10px] bg-white hover:bg-ink-100 border border-ink-200 text-ink-700 text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <ArrowLeft size={16} strokeWidth={1.5} />
              {step === 2 ? (
                <>
                  <span className="sm:hidden">Voltar</span>
                  <span className="hidden sm:inline">Trocar atividade</span>
                </>
              ) : (
                'Voltar'
              )}
            </button>

            {step === 2 ? (
              <button
                type="button"
                onClick={handleAdvanceFromStep2}
                className="min-h-[44px] px-4 sm:px-5 py-2 rounded-[10px] bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <span className="sm:hidden">Continuar</span>
                <span className="hidden sm:inline">Continuar para seus dados</span>
                <ArrowRight size={16} strokeWidth={1.75} />
              </button>
            ) : (
              <button
                type="submit"
                form="service-visit-customer-form"
                disabled={submitting}
                className="min-h-[44px] px-4 sm:px-5 py-2 rounded-[10px] bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Registrando...
                  </>
                ) : (
                  <>
                    Agendar visita técnica
                    <ArrowRight size={16} strokeWidth={1.75} />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
