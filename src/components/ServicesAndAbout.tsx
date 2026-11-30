import {
  ShieldCheck,
  Wrench,
  Compass,
  ArrowUpRight,
  CheckCircle2,
  CalendarCheck2,
  MapPin,
  Clock,
} from 'lucide-react';
import { ServiceActivityType } from '../lib/serviceVisitEngine';

interface ServicesAndAboutProps {
  onOpenServiceVisit: (activity?: ServiceActivityType) => void;
}

interface ServiceItem {
  code: string;
  activity: ServiceActivityType;
  badge: string;
  icon: typeof ShieldCheck;
  title: string;
  ctaLabel: string;
  summary: string;
  bullets: string[];
  accentTopBar: string;
  iconBoxClass: string;
  iconClass: string;
  badgeClass: string;
  checkClass: string;
}

const SERVICES: ServiceItem[] = [
  {
    code: '01',
    activity: 'sanitizacao',
    badge: 'Preventiva',
    icon: ShieldCheck,
    title: 'Manutenção preventiva e sanitização',
    ctaLabel: 'Agendar sanitização',
    summary:
      'Preserva a qualidade sensorial do chopp e evita paradas inesperadas nos horários de pico.',
    bullets: [
      'Assepsia e sanitização completa de linhas, torneiras e serpentinas',
      'Análise térmica, elétrica e detecção precoce de falhas na operação',
    ],
    accentTopBar: 'from-sky-400/90 via-cyan-300/80 to-sky-400/20',
    iconBoxClass: 'bg-sky-400/15 border-sky-300/35',
    iconClass: 'text-sky-300',
    badgeClass: 'bg-sky-400/15 text-sky-200 border-sky-300/30',
    checkClass: 'text-sky-300',
  },
  {
    code: '02',
    activity: 'corretivo',
    badge: 'Atendimento ágil',
    icon: Wrench,
    title: 'Manutenção corretiva',
    ctaLabel: 'Abrir chamado corretivo',
    summary:
      'Diagnóstico técnico preciso e reparo com peças originais para restabelecer o desempenho de fábrica.',
    bullets: [
      'Reparos elétricos e troca de controladores de temperatura',
      'Sistema de refrigeração, carga de gás e revisão estrutural',
    ],
    accentTopBar: 'from-amber-400/95 via-amber-300/80 to-amber-400/20',
    iconBoxClass: 'bg-amber-400/15 border-amber-300/40',
    iconClass: 'text-amber-300',
    badgeClass: 'bg-amber-400/15 text-amber-200 border-amber-300/35',
    checkClass: 'text-amber-300',
  },
  {
    code: '03',
    activity: 'projeto_instalacao',
    badge: 'Sob medida',
    icon: Compass,
    title: 'Projetos e instalações',
    ctaLabel: 'Solicitar projeto / instalação',
    summary:
      'Dimensionamento completo de balcões, pré-resfriadores e sistemas de extração sob medida.',
    bullets: [
      'Estrutura técnica para bares, restaurantes, cervejarias e eventos',
      'Suporte técnico e fornecimento de peças específicas de reposição',
    ],
    accentTopBar: 'from-blue-400/95 via-sky-300/75 to-blue-400/20',
    iconBoxClass: 'bg-blue-400/15 border-blue-300/40',
    iconClass: 'text-blue-300',
    badgeClass: 'bg-blue-400/15 text-blue-200 border-blue-300/35',
    checkClass: 'text-blue-300',
  },
];

export default function ServicesAndAbout({ onOpenServiceVisit }: ServicesAndAboutProps) {
  return (
    <>
      {/* Technical Services Section — High-contrast service request hub */}
      <section
        id="servicos"
        className="relative overflow-hidden scroll-mt-28 bg-gradient-to-b from-[#0A1525] via-[#0D1B2E] to-[#0A1320] text-white border-y border-sky-400/20 py-16 sm:py-20"
      >
        {/* Subtle refrigeration-blue ambient illumination */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 h-72 bg-[radial-gradient(ellipse_65%_60%_at_50%_0%,rgba(56,189,248,0.18),transparent_72%)]"
        />

        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header with unmistakable service-request primary CTA */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-sky-400/15 border border-sky-300/35 px-3 py-1">
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-sky-300" />
                <span className="font-mono text-xs font-medium text-sky-200">
                  Serviços técnicos Refrimaq
                </span>
              </div>

              <h2 className="text-2xl sm:text-[36px] leading-[1.12] font-semibold text-white tracking-[-0.024em] [text-wrap:balance] mt-3.5">
                Assistência especializada para manter seu chopp na temperatura exata
              </h2>
              <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
                Equipe própria capacitada em refrigeração de chopp e pós-mix, atendendo bares,
                cervejarias, eventos e operações comerciais com agilidade e peças originais.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} strokeWidth={1.75} aria-hidden="true" className="text-sky-300" />
                  Atendimento técnico no RS
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} strokeWidth={1.75} aria-hidden="true" className="text-sky-300" />
                  Protocolo online imediato
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} strokeWidth={1.75} aria-hidden="true" className="text-sky-300" />
                  Peças originais <span translate="no">Memo</span>
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onOpenServiceVisit()}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-[11px] bg-white hover:bg-sky-50 active:bg-sky-100 text-[#0A1525] font-semibold text-sm inline-flex items-center justify-center gap-2.5 shadow-[0_10px_28px_rgba(14,100,200,0.35)] transition-[background-color,transform,box-shadow] duration-200 ease-smooth hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1B2E] [touch-action:manipulation]"
              >
                <CalendarCheck2 size={18} strokeWidth={2} aria-hidden="true" className="text-[#0B4F9C]" />
                Solicitar visita técnica
                <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
              </button>
              <p className="text-xs text-slate-300 mt-2 lg:text-right">
                Escolha o serviço abaixo ou abra um chamado agora
              </p>
            </div>
          </div>

          {/* 3 Elevated Service Cards with full-width high-contrast action buttons */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {SERVICES.map(srv => {
              const Icon = srv.icon;
              return (
                <article
                  key={srv.code}
                  className="group relative overflow-hidden bg-[#13233A]/95 hover:bg-[#172B47] border border-sky-300/20 hover:border-sky-300/50 rounded-[16px] p-6 sm:p-7 flex flex-col justify-between shadow-[0_14px_34px_rgba(0,0,0,0.34)] transition-[transform,background-color,border-color,box-shadow] duration-200 ease-smooth hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  {/* Top luminous accent line */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${srv.accentTopBar}`}
                  />

                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-11 h-11 rounded-[10px] border flex items-center justify-center shrink-0 ${srv.iconBoxClass}`}
                        >
                          <Icon size={20} strokeWidth={1.75} aria-hidden="true" className={srv.iconClass} />
                        </div>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${srv.badgeClass}`}
                        >
                          {srv.badge}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-medium text-slate-300 tabular-nums">
                        {srv.code}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-[19px] font-semibold text-white tracking-[-0.015em]">
                      {srv.title}
                    </h3>
                    <p className="text-sm text-slate-300 mt-2 leading-relaxed">{srv.summary}</p>

                    <ul className="mt-5 space-y-3">
                      {srv.bullets.map(b => (
                        <li key={b} className="flex items-start gap-2.5 text-sm text-slate-100 leading-snug">
                          <CheckCircle2
                            size={16}
                            strokeWidth={1.9}
                            aria-hidden="true"
                            className={`${srv.checkClass} shrink-0 mt-0.5`}
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-5 border-t border-sky-200/15">
                    <button
                      type="button"
                      onClick={() => onOpenServiceVisit(srv.activity)}
                      className="group/btn w-full min-h-[46px] px-4 py-2.5 rounded-[10px] bg-[#1268CC] hover:bg-[#1A79E8] active:bg-[#0E56AC] border border-sky-300/35 text-sm font-semibold text-white inline-flex items-center justify-between gap-2 shadow-[0_6px_18px_rgba(18,104,204,0.36)] transition-[background-color,border-color,box-shadow] duration-200 ease-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#13233A] [touch-action:manipulation]"
                    >
                      <span>{srv.ctaLabel}</span>
                      <ArrowUpRight
                        size={17}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="shrink-0 transition-transform duration-200 ease-smooth group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 motion-reduce:transition-none motion-reduce:transform-none"
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Authentic Institutional Section — Quem Somos (verbatim facts from refrimaqrs.com.br) */}
      <section id="quem-somos" className="scroll-mt-28 bg-white border-b border-ink-200 py-16 sm:py-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono text-xs text-brand-600">Quem somos</p>
              <h2 className="text-2xl sm:text-[32px] leading-[1.15] font-medium text-ink-900 tracking-[-0.02em] [text-wrap:balance]">
                Especialistas em refrigeração para chopp e pós-mix no Rio Grande do Sul
              </h2>
              <p className="text-sm sm:text-base text-ink-600 leading-relaxed">
                A Refrimaq atua na prestação de serviços técnicos e no fornecimento de equipamentos
                de alta performance voltados ao setor de chopp e pós-mix. Representamos com
                exclusividade no Rio Grande do Sul a <strong>Memo</strong>, maior indústria da
                América Latina na fabricação de chopeiras elétricas e a gelo, torres de chopp,
                cervejeiras, pré-resfriadores e acessórios.
              </p>
              <p className="text-sm sm:text-base text-ink-600 leading-relaxed">
                Oferecemos suporte técnico especializado, peças originais de reposição, foco em
                segurança operacional e redução de custos de manutenção para bares, restaurantes,
                cervejarias e eventos.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-4">
              <div className="bg-ink-50 border border-ink-200 rounded-[12px] p-5">
                <p className="font-mono text-xs text-ink-500">Parceria oficial</p>
                <div className="mt-3">
                  <div className="bg-white border border-ink-200 rounded-[8px] p-3.5">
                    <p className="text-sm font-medium text-ink-900">Memo</p>
                    <p className="text-xs text-ink-500 mt-1">
                      Representação exclusiva no Rio Grande do Sul em chopeiras, torres, pré-resfriadores e peças originais
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-ink-50 border border-ink-200 rounded-[12px] p-5 space-y-3">
                <div>
                  <p className="font-mono text-xs text-ink-500">Missão</p>
                  <p className="text-sm text-ink-700 mt-1 leading-relaxed">
                    Prestar aos nossos clientes atendimento rápido, confiável e com preço justo.
                  </p>
                </div>
                <div className="pt-3 border-t border-ink-200">
                  <p className="font-mono text-xs text-ink-500">Compromisso operacional</p>
                  <p className="text-sm text-ink-700 mt-1 leading-relaxed">
                    Atendimento próximo e transparente do dimensionamento do equipamento à
                    manutenção preventiva em campo.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
