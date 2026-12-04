import type { Dispatch, SetStateAction } from 'react';
import {
  CORRECTIVE_EQUIPMENTS,
  CORRECTIVE_SYMPTOMS,
  CORRECTIVE_URGENCIES,
  PROJECT_ENVIRONMENTS,
  PROJECT_HAS_EQUIP_OPTIONS,
  PROJECT_POINTS_OPTIONS,
  PROJECT_TIMELINE_OPTIONS,
  PROJECT_TYPES,
  SANITIZATION_EQUIP_COUNTS,
  SANITIZATION_FREQ_OPTIONS,
  SANITIZATION_LAST_OPTIONS,
  SANITIZATION_PLACES,
  SANITIZATION_TAPS_OPTIONS,
  ServiceVisitDraft,
  VOLTAGE_OPTIONS,
} from '../../lib/serviceVisitEngine';

interface ServiceVisitStepDetailsProps {
  draft: ServiceVisitDraft;
  setDraft: Dispatch<SetStateAction<ServiceVisitDraft>>;
  onClearError: () => void;
}

export default function ServiceVisitStepDetails({
  draft,
  setDraft,
  onClearError,
}: ServiceVisitStepDetailsProps) {
  function toggleCorrectiveSymptom(symptom: string) {
    setDraft(prev => {
      const exists = prev.corrective.symptoms.includes(symptom);
      const next = exists
        ? prev.corrective.symptoms.filter(s => s !== symptom)
        : [...prev.corrective.symptoms, symptom];
      return {
        ...prev,
        corrective: { ...prev.corrective, symptoms: next },
      };
    });
    onClearError();
  }

  if (draft.activity === 'corretivo') {
    return (
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink-900 mb-2">
            1. Qual equipamento está apresentando problema? <span className="text-brand-600">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CORRECTIVE_EQUIPMENTS.map(eq => {
              const active = draft.corrective.equipment === eq;
              return (
                <button
                  key={eq}
                  type="button"
                  onClick={() => {
                    setDraft(prev => ({
                      ...prev,
                      corrective: { ...prev.corrective, equipment: eq },
                    }));
                    onClearError();
                  }}
                  className={`min-h-[42px] px-3.5 py-2 rounded-[8px] border text-sm text-left font-medium transition-colors ${
                    active
                      ? 'bg-brand-500 border-brand-500 text-white'
                      : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400 hover:bg-ink-50'
                  }`}
                >
                  {eq}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-900 mb-1">
            2. Quais sintomas você observou? <span className="text-brand-600">*</span>
          </label>
          <p className="text-xs text-ink-500 mb-2.5">Pode marcar mais de uma opção</p>
          <div className="flex flex-wrap gap-2">
            {CORRECTIVE_SYMPTOMS.map(sym => {
              const active = draft.corrective.symptoms.includes(sym);
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => toggleCorrectiveSymptom(sym)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-[8px] border text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'bg-ink-900 border-ink-900 text-white'
                      : 'bg-ink-50 border-ink-200 text-ink-700 hover:border-ink-400 hover:bg-white'
                  }`}
                >
                  {sym}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-900 mb-2">
            3. Qual a urgência do atendimento? <span className="text-brand-600">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {CORRECTIVE_URGENCIES.map(u => {
              const active = draft.corrective.urgency === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() =>
                    setDraft(prev => ({
                      ...prev,
                      corrective: { ...prev.corrective, urgency: u.id },
                    }))
                  }
                  className={`p-3 rounded-[8px] border text-left transition-colors ${
                    active
                      ? 'bg-brand-500 border-brand-500 text-white'
                      : 'bg-white border-ink-200 text-ink-800 hover:border-ink-400'
                  }`}
                >
                  <p className="text-sm font-medium">{u.label}</p>
                  <p
                    className={`text-xs mt-0.5 leading-snug ${
                      active ? 'text-white/85' : 'text-ink-500'
                    }`}
                  >
                    {u.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="visit-corr-brand"
              className="block text-sm font-medium text-ink-900 mb-1.5"
            >
              Marca / Modelo <span className="text-ink-400 font-normal">(opcional)</span>
            </label>
            <input
              id="visit-corr-brand"
              type="text"
              value={draft.corrective.brandModel}
              onChange={e =>
                setDraft(prev => ({
                  ...prev,
                  corrective: { ...prev.corrective, brandModel: e.target.value },
                }))
              }
              placeholder="Ex.: Memo Advantage 70L/h, Metalfrio"
              className="w-full h-11 px-3.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-900 mb-1.5">
              Tensão elétrica <span className="text-ink-400 font-normal">(opcional)</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {VOLTAGE_OPTIONS.map(v => {
                const active = draft.corrective.voltage === v;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() =>
                      setDraft(prev => ({
                        ...prev,
                        corrective: { ...prev.corrective, voltage: v },
                      }))
                    }
                    className={`h-11 rounded-[8px] border text-sm font-mono transition-colors ${
                      active
                        ? 'bg-ink-900 border-ink-900 text-white'
                        : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                    }`}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="visit-corr-notes"
            className="block text-sm font-medium text-ink-900 mb-1.5"
          >
            Observações técnicas <span className="text-ink-400 font-normal">(opcional)</span>
          </label>
          <textarea
            id="visit-corr-notes"
            rows={2}
            value={draft.corrective.notes}
            onChange={e =>
              setDraft(prev => ({
                ...prev,
                corrective: { ...prev.corrective, notes: e.target.value },
              }))
            }
            placeholder="Ex.: código no controlador, quando começou a falha ou detalhe do acesso"
            className="w-full px-3.5 py-2.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900 resize-none"
          />
        </div>
      </div>
    );
  }

  if (draft.activity === 'sanitizacao') {
    return (
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink-900 mb-2">
            1. Tipo de estabelecimento ou uso <span className="text-brand-600">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SANITIZATION_PLACES.map(place => {
              const active = draft.sanitization.placeType === place;
              return (
                <button
                  key={place}
                  type="button"
                  onClick={() => {
                    setDraft(prev => ({
                      ...prev,
                      sanitization: { ...prev.sanitization, placeType: place },
                    }));
                    onClearError();
                  }}
                  className={`min-h-[42px] px-3 py-2 rounded-[8px] border text-sm font-medium transition-colors ${
                    active
                      ? 'bg-brand-500 border-brand-500 text-white'
                      : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400 hover:bg-ink-50'
                  }`}
                >
                  {place}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink-900 mb-2">
              2. Qtd. de chopeiras / equipamentos <span className="text-brand-600">*</span>
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {SANITIZATION_EQUIP_COUNTS.map(cnt => {
                const active = draft.sanitization.equipmentCount === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() =>
                      setDraft(prev => ({
                        ...prev,
                        sanitization: { ...prev.sanitization, equipmentCount: cnt },
                      }))
                    }
                    className={`h-11 rounded-[8px] border font-mono text-sm font-medium transition-colors ${
                      active
                        ? 'bg-ink-900 border-ink-900 text-white'
                        : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                    }`}
                  >
                    {cnt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-900 mb-2">
              3. Total aproximado de torneiras <span className="text-brand-600">*</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {SANITIZATION_TAPS_OPTIONS.map(taps => {
                const active = draft.sanitization.tapsRange === taps;
                return (
                  <button
                    key={taps}
                    type="button"
                    onClick={() => {
                      setDraft(prev => ({
                        ...prev,
                        sanitization: { ...prev.sanitization, tapsRange: taps },
                      }));
                      onClearError();
                    }}
                    className={`h-11 px-2.5 rounded-[8px] border text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'bg-brand-500 border-brand-500 text-white'
                        : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                    }`}
                  >
                    {taps}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-900 mb-2">
            4. Quando foi a última sanitização? <span className="text-brand-600">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {SANITIZATION_LAST_OPTIONS.map(opt => {
              const active = draft.sanitization.lastSanitization === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setDraft(prev => ({
                      ...prev,
                      sanitization: { ...prev.sanitization, lastSanitization: opt },
                    }));
                    onClearError();
                  }}
                  className={`min-h-[42px] px-3 py-2 rounded-[8px] border text-sm font-medium text-left transition-colors ${
                    active
                      ? 'bg-ink-900 border-ink-900 text-white'
                      : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-900 mb-2">
            5. Frequência desejada <span className="text-brand-600">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {SANITIZATION_FREQ_OPTIONS.map(freq => {
              const active = draft.sanitization.frequency === freq;
              return (
                <button
                  key={freq}
                  type="button"
                  onClick={() => {
                    setDraft(prev => ({
                      ...prev,
                      sanitization: { ...prev.sanitization, frequency: freq },
                    }));
                    onClearError();
                  }}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-[8px] border text-sm font-medium text-left transition-colors ${
                    active
                      ? 'bg-brand-500 border-brand-500 text-white'
                      : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                  }`}
                >
                  {freq}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="visit-san-notes"
            className="block text-sm font-medium text-ink-900 mb-1.5"
          >
            Observações <span className="text-ink-400 font-normal">(opcional)</span>
          </label>
          <textarea
            id="visit-san-notes"
            rows={2}
            value={draft.sanitization.notes}
            onChange={e =>
              setDraft(prev => ({
                ...prev,
                sanitization: { ...prev.sanitization, notes: e.target.value },
              }))
            }
            placeholder="Ex.: tipo de bebida (chopp, vinho, pós-mix) ou restrição de horário do bar"
            className="w-full px-3.5 py-2.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900 resize-none"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-ink-900 mb-2">
          1. Qual o tipo de projeto ou instalação? <span className="text-brand-600">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PROJECT_TYPES.map(pt => {
            const active = draft.project.projectType === pt;
            return (
              <button
                key={pt}
                type="button"
                onClick={() => {
                  setDraft(prev => ({
                    ...prev,
                    project: { ...prev.project, projectType: pt },
                  }));
                  onClearError();
                }}
                className={`min-h-[44px] px-3.5 py-2 rounded-[8px] border text-sm font-medium text-left transition-colors ${
                  active
                    ? 'bg-brand-500 border-brand-500 text-white'
                    : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                }`}
              >
                {pt}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink-900 mb-2">
          2. Tipo de ambiente <span className="text-brand-600">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PROJECT_ENVIRONMENTS.map(env => {
            const active = draft.project.environmentType === env;
            return (
              <button
                key={env}
                type="button"
                onClick={() => {
                  setDraft(prev => ({
                    ...prev,
                    project: { ...prev.project, environmentType: env },
                  }));
                  onClearError();
                }}
                className={`min-h-[42px] px-3 py-2 rounded-[8px] border text-sm font-medium transition-colors ${
                  active
                    ? 'bg-ink-900 border-ink-900 text-white'
                    : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                }`}
              >
                {env}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink-900 mb-2">
          3. Você já possui os equipamentos? <span className="text-brand-600">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PROJECT_HAS_EQUIP_OPTIONS.map(opt => {
            const active = draft.project.hasEquipment === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setDraft(prev => ({
                    ...prev,
                    project: { ...prev.project, hasEquipment: opt },
                  }));
                  onClearError();
                }}
                className={`min-h-[44px] px-3 py-2 rounded-[8px] border text-xs sm:text-sm font-medium text-left transition-colors ${
                  active
                    ? 'bg-brand-500 border-brand-500 text-white'
                    : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-ink-900 mb-2">
            4. Quantidade de torneiras / pontos <span className="text-brand-600">*</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {PROJECT_POINTS_OPTIONS.map(pts => {
              const active = draft.project.pointsRange === pts;
              return (
                <button
                  key={pts}
                  type="button"
                  onClick={() => {
                    setDraft(prev => ({
                      ...prev,
                      project: { ...prev.project, pointsRange: pts },
                    }));
                    onClearError();
                  }}
                  className={`h-11 px-2.5 rounded-[8px] border text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'bg-ink-900 border-ink-900 text-white'
                      : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                  }`}
                >
                  {pts}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-900 mb-2">
            5. Previsão desejada <span className="text-brand-600">*</span>
          </label>
          <div className="space-y-1.5">
            {PROJECT_TIMELINE_OPTIONS.map(t => {
              const active = draft.project.timeline === t.label;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setDraft(prev => ({
                      ...prev,
                      project: { ...prev.project, timeline: t.label },
                    }));
                    onClearError();
                  }}
                  className={`w-full min-h-[38px] px-3 py-1.5 rounded-[8px] border text-xs sm:text-sm font-medium text-left transition-colors ${
                    active
                      ? 'bg-brand-500 border-brand-500 text-white'
                      : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="visit-proj-notes"
          className="block text-sm font-medium text-ink-900 mb-1.5"
        >
          Detalhes do espaço / projeto <span className="text-ink-400 font-normal">(opcional)</span>
        </label>
        <textarea
          id="visit-proj-notes"
          rows={2}
          value={draft.project.notes}
          onChange={e =>
            setDraft(prev => ({
              ...prev,
              project: { ...prev.project, notes: e.target.value },
            }))
          }
          placeholder="Ex.: distância do balcão à câmara fria, tensão disponível ou data do evento"
          className="w-full px-3.5 py-2.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900 resize-none"
        />
      </div>
    </div>
  );
}
