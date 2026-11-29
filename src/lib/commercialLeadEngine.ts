import { REFRIMAQ_EMAIL, REFRIMAQ_WHATSAPP_PRIMARY } from './quoteEngine';
import { formatPhoneBr, isValidPhoneBr } from './serviceVisitEngine';

export interface CommercialLeadDraft {
  companyName: string;
  phone: string;
  email: string;
  honeypot?: string;
}

export interface CommercialLeadSubmissionResult {
  ok: boolean;
  message: string;
  mailtoUrl: string;
  whatsappUrl: string;
  needsActivation?: boolean;
}

const DEFAULT_FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${REFRIMAQ_EMAIL}`;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  return EMAIL_REGEX.test(trimmed);
}

export function validateCommercialLead(draft: CommercialLeadDraft): string | null {
  if (draft.companyName.trim().length < 2) {
    return 'Informe o nome da empresa.';
  }
  if (!isValidPhoneBr(draft.phone)) {
    return 'Informe um telefone de contato válido com DDD (10 ou 11 dígitos).';
  }
  if (!isValidEmail(draft.email)) {
    return 'Informe um e-mail válido.';
  }
  return null;
}

export function buildCommercialLeadEmailBody(draft: CommercialLeadDraft): string {
  const company = draft.companyName.trim();
  const phone = formatPhoneBr(draft.phone);
  const email = draft.email.trim();
  return [
    'Nova solicitação de Tabela Comercial e Lançamentos pelo site Refrimaq:',
    '',
    `Empresa: ${company}`,
    `Telefone de contato: ${phone}`,
    `E-mail: ${email}`,
    '',
    'Enviado via refrimaqrs.com.br',
  ].join('\n');
}

export function buildCommercialLeadMailtoUrl(draft: CommercialLeadDraft): string {
  const company = draft.companyName.trim();
  const subject = `Solicitação de Tabela Comercial e Lançamentos — ${company}`;
  const body = buildCommercialLeadEmailBody(draft);
  return `mailto:${REFRIMAQ_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildCommercialLeadWhatsAppUrl(draft: CommercialLeadDraft): string {
  const company = draft.companyName.trim();
  const phone = formatPhoneBr(draft.phone);
  const email = draft.email.trim();
  const msg = `Olá, Refrimaq! Sou da empresa ${company} (Tel: ${phone} | E-mail: ${email}) e gostaria de receber a tabela comercial e lançamentos.`;
  return `https://wa.me/${REFRIMAQ_WHATSAPP_PRIMARY}?text=${encodeURIComponent(msg)}`;
}

export function buildCommercialLeadPayload(draft: CommercialLeadDraft): Record<string, string> {
  const company = draft.companyName.trim();
  const phone = formatPhoneBr(draft.phone);
  const email = draft.email.trim();
  return {
    Empresa: company,
    'Telefone de contato': phone,
    'E-mail': email,
    Origem: 'Site Refrimaq — Receba tabela comercial e lançamentos',
    _subject: `Solicitação de Tabela Comercial e Lançamentos — ${company}`,
    _replyto: email,
    _template: 'table',
    _captcha: 'false',
    _honey: (draft.honeypot ?? '').trim(),
  };
}

function resolveEndpoint(): string {
  const envEndpoint =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_COMMERCIAL_FORM_ENDPOINT as string | undefined)?.trim()
      : undefined;
  return envEndpoint || DEFAULT_FORMSUBMIT_ENDPOINT;
}

export async function submitCommercialLead(
  draft: CommercialLeadDraft,
  fetchImpl: typeof fetch = fetch,
  endpoint: string = resolveEndpoint()
): Promise<CommercialLeadSubmissionResult> {
  const validationError = validateCommercialLead(draft);
  const mailtoUrl = buildCommercialLeadMailtoUrl(draft);
  const whatsappUrl = buildCommercialLeadWhatsAppUrl(draft);

  if (validationError) {
    return {
      ok: false,
      message: validationError,
      mailtoUrl,
      whatsappUrl,
    };
  }

  // Proteção honeypot silenciosa contra robôs de spam
  if ((draft.honeypot ?? '').trim().length > 0) {
    return {
      ok: true,
      message: `Solicitação enviada para ${REFRIMAQ_EMAIL}. Nossa equipe comercial retornará em breve.`,
      mailtoUrl,
      whatsappUrl,
    };
  }

  const payload = buildCommercialLeadPayload(draft);

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    let data: { success?: boolean | string; message?: string } = {};
    try {
      data = (await response.json()) as { success?: boolean | string; message?: string };
    } catch {
      data = {};
    }

    const isSuccess = response.ok && (data.success === true || data.success === 'true');
    if (isSuccess) {
      return {
        ok: true,
        message: `Solicitação enviada para ${REFRIMAQ_EMAIL}! Nossa equipe comercial retornará em breve.`,
        mailtoUrl,
        whatsappUrl,
      };
    }

    const rawMsg = String(data.message ?? '');
    if (/activat/i.test(rawMsg)) {
      return {
        ok: false,
        needsActivation: true,
        message: `Envio aguardando ativação única na caixa ${REFRIMAQ_EMAIL}. Você também pode concluir agora pelo botão de e-mail ou WhatsApp abaixo.`,
        mailtoUrl,
        whatsappUrl,
      };
    }

    return {
      ok: false,
      message: `Não foi possível enviar automaticamente agora. Clique abaixo para enviar direto para ${REFRIMAQ_EMAIL} ou pelo WhatsApp.`,
      mailtoUrl,
      whatsappUrl,
    };
  } catch {
    return {
      ok: false,
      message: `Sem resposta do servidor de envio no momento. Clique abaixo para enviar direto para ${REFRIMAQ_EMAIL} ou pelo WhatsApp.`,
      mailtoUrl,
      whatsappUrl,
    };
  }
}
