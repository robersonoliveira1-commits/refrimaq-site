import { ArrowRight, Compass, ShieldCheck, Wrench } from 'lucide-react';
import { SERVICE_ACTIVITIES, ServiceActivityType } from '../../lib/serviceVisitEngine';

const ACTIVITY_ICONS: Record<ServiceActivityType, typeof Wrench> = {
  corretivo: Wrench,
  sanitizacao: ShieldCheck,
  projeto_instalacao: Compass,
};

interface ServiceVisitStepActivityProps {
  selectedActivity: ServiceActivityType;
  onSelectActivity: (activity: ServiceActivityType) => void;
  onViewServices: () => void;
}

export default function ServiceVisitStepActivity({
  selectedActivity,
  onSelectActivity,
  onViewServices,
}: ServiceVisitStepActivityProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-600 leading-relaxed">
        Selecione o tipo de atendimento para direcionarmos o técnico, as ferramentas e as peças
        adequadas à sua necessidade:
      </p>

      <div className="grid grid-cols-1 gap-3">
        {SERVICE_ACTIVITIES.map(act => {
          const Icon = ACTIVITY_ICONS[act.id];
          const selected = selectedActivity === act.id;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => onSelectActivity(act.id)}
              className={`group w-full text-left p-4 sm:p-5 rounded-[12px] border transition-all flex items-start gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                selected
                  ? 'border-brand-500 bg-brand-50/40'
                  : 'border-ink-200 bg-white hover:border-ink-400 hover:bg-ink-50/60'
              }`}
            >
              <div className="w-11 h-11 rounded-[10px] bg-ink-900 text-white flex items-center justify-center shrink-0 group-hover:bg-brand-500 transition-colors">
                <Icon size={20} strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-medium text-ink-900">{act.label}</span>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-[5px] bg-ink-100 text-ink-600 shrink-0">
                    {act.badge}
                  </span>
                </div>
                <p className="text-sm text-ink-600 mt-1 leading-relaxed">{act.summary}</p>
              </div>
              <ArrowRight
                size={18}
                strokeWidth={1.5}
                className="text-ink-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
              />
            </button>
          );
        })}
      </div>

      <div className="pt-2 flex items-center justify-between text-xs text-ink-500 border-t border-ink-100">
        <span>Atendimento técnico próprio no RS · Peças originais</span>
        <button
          type="button"
          onClick={onViewServices}
          className="text-brand-600 hover:text-brand-700 font-medium underline underline-offset-2 shrink-0"
        >
          Ver detalhes dos serviços
        </button>
      </div>
    </div>
  );
}
