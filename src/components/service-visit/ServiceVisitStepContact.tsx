import type { Dispatch, FormEvent, SetStateAction } from 'react';
import { Building2, Calendar, MapPin, Phone, User } from 'lucide-react';
import {
  RS_CITY_SUGGESTIONS,
  ServiceVisitDraft,
  ServiceVisitPeriod,
  VISIT_PERIOD_OPTIONS,
  formatPhoneBr,
} from '../../lib/serviceVisitEngine';

interface ServiceVisitStepContactProps {
  draft: ServiceVisitDraft;
  setDraft: Dispatch<SetStateAction<ServiceVisitDraft>>;
  todayIso: string;
  onSubmit: (e: FormEvent) => void;
  onClearError: () => void;
}

export default function ServiceVisitStepContact({
  draft,
  setDraft,
  todayIso,
  onSubmit,
  onClearError,
}: ServiceVisitStepContactProps) {
  return (
    <form id="service-visit-customer-form" onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm text-ink-600">
        Preencha seus dados de contato para registrarmos sua solicitação e agilizarmos o retorno
        técnico:
      </p>

      {/* Invisible anti-bot honeypot */}
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={draft.customer.honeypot ?? ''}
          onChange={e =>
            setDraft(prev => ({
              ...prev,
              customer: { ...prev.customer, honeypot: e.target.value },
            }))
          }
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="visit-customer-name"
            className="block text-sm font-medium text-ink-900 mb-1.5"
          >
            Seu nome <span className="text-brand-600">*</span>
          </label>
          <div className="relative">
            <User
              size={16}
              strokeWidth={1.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              id="visit-customer-name"
              type="text"
              required
              value={draft.customer.name}
              onChange={e => {
                setDraft(prev => ({
                  ...prev,
                  customer: { ...prev.customer, name: e.target.value },
                }));
                onClearError();
              }}
              placeholder="Nome completo"
              className="w-full h-11 pl-9 pr-3.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="visit-customer-company"
            className="block text-sm font-medium text-ink-900 mb-1.5"
          >
            Empresa / Estabelecimento <span className="text-ink-400 font-normal">(opcional)</span>
          </label>
          <div className="relative">
            <Building2
              size={16}
              strokeWidth={1.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              id="visit-customer-company"
              type="text"
              value={draft.customer.company}
              onChange={e =>
                setDraft(prev => ({
                  ...prev,
                  customer: { ...prev.customer, company: e.target.value },
                }))
              }
              placeholder="Ex.: Bar, restaurante ou residência"
              className="w-full h-11 pl-9 pr-3.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="visit-customer-phone"
            className="block text-sm font-medium text-ink-900 mb-1.5"
          >
            Telefone / WhatsApp <span className="text-brand-600">*</span>
          </label>
          <div className="relative">
            <Phone
              size={16}
              strokeWidth={1.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              id="visit-customer-phone"
              type="tel"
              required
              inputMode="tel"
              value={draft.customer.phone}
              onChange={e => {
                setDraft(prev => ({
                  ...prev,
                  customer: { ...prev.customer, phone: formatPhoneBr(e.target.value) },
                }));
                onClearError();
              }}
              placeholder="(51) 99999-9999"
              className="w-full h-11 pl-9 pr-3.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900 tabular-nums"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="visit-customer-city"
            className="block text-sm font-medium text-ink-900 mb-1.5"
          >
            Cidade / UF <span className="text-brand-600">*</span>
          </label>
          <div className="relative">
            <MapPin
              size={16}
              strokeWidth={1.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              id="visit-customer-city"
              type="text"
              required
              list="refrimaq-rs-cities"
              value={draft.customer.city}
              onChange={e => {
                setDraft(prev => ({
                  ...prev,
                  customer: { ...prev.customer, city: e.target.value },
                }));
                onClearError();
              }}
              placeholder="Ex.: Porto Alegre - RS"
              className="w-full h-11 pl-9 pr-3.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900"
            />
            <datalist id="refrimaq-rs-cities">
              {RS_CITY_SUGGESTIONS.map(city => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="visit-customer-address"
          className="block text-sm font-medium text-ink-900 mb-1.5"
        >
          Bairro / Endereço <span className="text-ink-400 font-normal">(opcional)</span>
        </label>
        <input
          id="visit-customer-address"
          type="text"
          value={draft.customer.address}
          onChange={e =>
            setDraft(prev => ({
              ...prev,
              customer: { ...prev.customer, address: e.target.value },
            }))
          }
          placeholder="Rua, número e bairro para agilizar o roteiro técnico"
          className="w-full h-11 px-3.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-ink-100">
        <div>
          <label
            htmlFor="visit-preferred-date"
            className="block text-sm font-medium text-ink-900 mb-1.5"
          >
            Data preferencial <span className="text-ink-400 font-normal">(opcional)</span>
          </label>
          <div className="relative">
            <Calendar
              size={16}
              strokeWidth={1.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none"
            />
            <input
              id="visit-preferred-date"
              type="date"
              min={todayIso}
              value={draft.customer.preferredDate}
              onChange={e =>
                setDraft(prev => ({
                  ...prev,
                  customer: { ...prev.customer, preferredDate: e.target.value },
                }))
              }
              className="w-full h-11 pl-9 pr-3.5 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900 tabular-nums"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="visit-preferred-period"
            className="block text-sm font-medium text-ink-900 mb-1.5"
          >
            Turno preferencial
          </label>
          <select
            id="visit-preferred-period"
            value={draft.customer.preferredPeriod}
            onChange={e =>
              setDraft(prev => ({
                ...prev,
                customer: {
                  ...prev.customer,
                  preferredPeriod: e.target.value as ServiceVisitPeriod,
                },
              }))
            }
            className="w-full h-11 px-3 rounded-[8px] bg-white border border-ink-200 focus:border-brand-500 focus:outline-none text-sm text-ink-900"
          >
            {VISIT_PERIOD_OPTIONS.map(p => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </form>
  );
}
