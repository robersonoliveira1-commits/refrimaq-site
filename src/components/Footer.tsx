import { useState } from 'react';
import { PhoneCall, Mail, MapPin, Send, Check, Loader2, AlertCircle } from 'lucide-react';
import {
  CategoryId,
  REFRIMAQ_CNPJ,
  REFRIMAQ_EMAIL,
  REFRIMAQ_WHATSAPP_PRIMARY,
  REFRIMAQ_WHATSAPP_SECONDARY,
} from '../lib/quoteEngine';
import { CATEGORIES } from '../data/catalog';
import { formatPhoneBr, ServiceActivityType } from '../lib/serviceVisitEngine';
import {
  CommercialLeadSubmissionResult,
  submitCommercialLead,
  validateCommercialLead,
} from '../lib/commercialLeadEngine';

interface FooterProps {
  onSelectCategory: (cat: CategoryId) => void;
  onGoSection: (sectionId: string) => void;
  onOpenServiceVisit: (activity?: ServiceActivityType) => void;
}

export default function Footer({
  onSelectCategory,
  onGoSection,
  onOpenServiceVisit,
}: FooterProps) {
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<CommercialLeadSubmissionResult | null>(null);

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const draft = { companyName, phone, email, honeypot };
    const localError = validateCommercialLead(draft);
    if (localError) {
      setFeedback({
        ok: false,
        message: localError,
        mailtoUrl: '',
        whatsappUrl: '',
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    const result = await submitCommercialLead(draft);
    setSubmitting(false);
    setFeedback(result);

    if (result.ok) {
      setCompanyName('');
      setPhone('');
      setEmail('');
      setHoneypot('');
    }
  }

  return (
    <footer id="contato">
      {/* Direct Commercial Table / Launches Capture Strip — Refrimaq Cobalt Accent */}
      <div className="bg-brand-500 text-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="shrink-0">
            <h2 className="text-lg sm:text-xl font-medium text-white">
              Receba tabela comercial e lançamentos
            </h2>
            <p className="text-sm text-white/80 mt-0.5">
              Preencha os dados da sua empresa para receber a tabela comercial por e-mail
            </p>
          </div>

          <div className="w-full xl:w-auto">
            <form
              onSubmit={handleLeadSubmit}
              noValidate
              className="relative grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-center gap-2.5 w-full xl:w-auto"
            >
              {/* Honeypot anti-spam oculto */}
              <input
                type="text"
                name="_honey"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={e => setHoneypot(e.target.value)}
                className="sr-only"
              />

              <input
                type="text"
                required
                aria-label="Nome da empresa"
                autoComplete="organization"
                value={companyName}
                onChange={e => {
                  setCompanyName(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="Nome da empresa"
                className="h-11 px-3.5 rounded-[8px] bg-white text-ink-900 placeholder:text-ink-500 text-sm focus:outline-none focus:ring-2 focus:ring-white/60 lg:w-52"
              />
              <input
                type="tel"
                required
                aria-label="Telefone de contato"
                autoComplete="tel"
                value={phone}
                onChange={e => {
                  setPhone(formatPhoneBr(e.target.value));
                  if (feedback) setFeedback(null);
                }}
                placeholder="Telefone de contato"
                className="h-11 px-3.5 rounded-[8px] bg-white text-ink-900 placeholder:text-ink-500 text-sm focus:outline-none focus:ring-2 focus:ring-white/60 lg:w-44"
              />
              <input
                type="email"
                required
                aria-label="E-mail"
                autoComplete="email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="E-mail"
                className="h-11 px-3.5 rounded-[8px] bg-white text-ink-900 placeholder:text-ink-500 text-sm focus:outline-none focus:ring-2 focus:ring-white/60 sm:col-span-2 lg:w-56"
              />
              <button
                type="submit"
                disabled={submitting}
                className="h-11 px-5 rounded-[8px] bg-ink-950 hover:bg-ink-900 disabled:opacity-70 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shrink-0 sm:col-span-2 lg:w-auto"
              >
                {submitting ? (
                  <Loader2 size={15} strokeWidth={1.75} className="animate-spin" />
                ) : feedback?.ok ? (
                  <Check size={15} strokeWidth={1.75} />
                ) : (
                  <Send size={15} strokeWidth={1.5} />
                )}
                {submitting ? 'Enviando...' : feedback?.ok ? 'Enviado' : 'Solicitar'}
              </button>
            </form>

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-2.5 rounded-[8px] px-3.5 py-2 text-xs flex flex-wrap items-center gap-2 ${
                  feedback.ok
                    ? 'bg-emerald-950/50 border border-emerald-300/40 text-emerald-50'
                    : 'bg-ink-950/60 border border-white/25 text-white'
                }`}
              >
                {feedback.ok ? (
                  <Check size={14} className="shrink-0 text-emerald-300" />
                ) : (
                  <AlertCircle size={14} className="shrink-0 text-amber-300" />
                )}
                <span>{feedback.message}</span>
                {!feedback.ok && feedback.mailtoUrl && (
                  <span className="inline-flex items-center gap-2 ml-auto">
                    <a
                      href={feedback.mailtoUrl}
                      className="underline font-medium hover:text-white/90"
                    >
                      Enviar por e-mail
                    </a>
                    {feedback.whatsappUrl && (
                      <>
                        <span aria-hidden="true">·</span>
                        <a
                          href={feedback.whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline font-medium hover:text-white/90"
                        >
                          WhatsApp
                        </a>
                      </>
                    )}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main 5-Column Store Footer */}
      <div className="bg-white border-t border-ink-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            {/* Brand Column */}
            <div className="space-y-4">
              <img
                src="/media/logo-dark.svg"
                alt="Refrimaq Refrigeração"
                className="h-12 w-auto object-contain"
              />
              <p className="text-xs text-ink-500 leading-relaxed">
                Soluções em refrigeração para chopp e pós-mix. Representante exclusiva Memo no RS
                com assistência técnica especializada.
              </p>
              <p className="font-mono text-xs text-ink-500 tabular-nums">
                CNPJ {REFRIMAQ_CNPJ}
              </p>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-sm font-medium text-ink-900 mb-3">Categorias</h3>
              <ul className="space-y-2 text-sm text-ink-600">
                {CATEGORIES.map(cat => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.id)}
                      className="hover:text-brand-600 transition-colors text-left"
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Institutional */}
            <div>
              <h3 className="text-sm font-medium text-ink-900 mb-3">Institucional</h3>
              <ul className="space-y-2 text-sm text-ink-600">
                <li>
                  <button
                    type="button"
                    onClick={() => onGoSection('quem-somos')}
                    className="hover:text-brand-600 transition-colors"
                  >
                    Quem somos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenServiceVisit('sanitizacao')}
                    className="hover:text-brand-600 transition-colors"
                  >
                    Sanitização / Preventiva
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenServiceVisit('corretivo')}
                    className="hover:text-brand-600 transition-colors"
                  >
                    Chamado corretivo
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenServiceVisit('projeto_instalacao')}
                    className="hover:text-brand-600 transition-colors"
                  >
                    Projetos e instalações
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-sm font-medium text-ink-900 mb-3">Atendimento</h3>
              <ul className="space-y-2.5 text-sm text-ink-600">
                <li>
                  <a
                    href={`https://wa.me/${REFRIMAQ_WHATSAPP_PRIMARY}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-brand-600 tabular-nums transition-colors"
                  >
                    <PhoneCall size={15} strokeWidth={1.5} className="text-ink-400 shrink-0" />
                    (51) 98574-7069
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${REFRIMAQ_WHATSAPP_SECONDARY}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:text-brand-600 tabular-nums transition-colors"
                  >
                    <PhoneCall size={15} strokeWidth={1.5} className="text-ink-400 shrink-0" />
                    (51) 99160-4815
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${REFRIMAQ_EMAIL}`}
                    className="inline-flex items-center gap-2 hover:text-brand-600 transition-colors break-all"
                  >
                    <Mail size={15} strokeWidth={1.5} className="text-ink-400 shrink-0" />
                    {REFRIMAQ_EMAIL}
                  </a>
                </li>
                <li className="inline-flex items-start gap-2 text-xs text-ink-500 pt-1">
                  <MapPin size={15} strokeWidth={1.5} className="text-ink-400 shrink-0 mt-0.5" />
                  <span>Rio Grande do Sul · Envio para todo o Brasil</span>
                </li>
              </ul>
            </div>

            {/* Social */}
            <div>
              <h3 className="text-sm font-medium text-ink-900 mb-3">Acompanhe</h3>
              <ul className="space-y-2 text-sm text-ink-600">
                <li>
                  <a
                    href="https://www.instagram.com/refrimaqrs/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand-600 transition-colors"
                  >
                    Instagram (@refrimaqrs)
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.facebook.com/profile.php?id=100091861432609&mibextid=ZbWKwL"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand-600 transition-colors"
                  >
                    Facebook Refrimaq
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.youtube.com/channel/UC1DuCq-G02QjNX2gZFT1F0A"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand-600 transition-colors"
                  >
                    YouTube Refrimaq
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-ink-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-ink-500">
            <p>© {new Date().getFullYear()} Refrimaq Refrigeração · Todos os direitos reservados</p>
            <p>Loja online · Parcelamento em até 10x sem juros · Entrega nacional</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
