import assert from 'node:assert/strict';
import {
  buildCommercialLeadMailtoUrl,
  buildCommercialLeadPayload,
  buildCommercialLeadWhatsAppUrl,
  isValidEmail,
  submitCommercialLead,
  validateCommercialLead,
} from '../src/lib/commercialLeadEngine';
import { REFRIMAQ_EMAIL } from '../src/lib/quoteEngine';

let passed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    throw err;
  }
}

async function run() {
  console.log('Running commercialLeadEngine unit tests...');

  await test('validates company name, BR phone and email accurately', () => {
    assert.equal(isValidEmail('compras@cervejaria.com.br'), true);
    assert.equal(isValidEmail('email-invalido'), false);
    assert.equal(isValidEmail('a@b'), false);

    assert.equal(
      validateCommercialLead({
        companyName: 'Choperia Sul Ltda',
        phone: '(51) 99876-5432',
        email: 'compras@choperiasul.com.br',
      }),
      null
    );
    assert.ok(
      validateCommercialLead({
        companyName: 'A',
        phone: '(51) 99876-5432',
        email: 'compras@choperiasul.com.br',
      })
    );
    assert.ok(
      validateCommercialLead({
        companyName: 'Choperia Sul Ltda',
        phone: '51999',
        email: 'compras@choperiasul.com.br',
      })
    );
    assert.ok(
      validateCommercialLead({
        companyName: 'Choperia Sul Ltda',
        phone: '(51) 99876-5432',
        email: 'sem-arroba.com',
      })
    );
  });

  await test('builds structured payload, mailto and WhatsApp fallback targeting cotacoes@refrimaqrs.com.br', () => {
    const draft = {
      companyName: 'Cervejaria Gaúcha',
      phone: '51985747069',
      email: 'contato@cervejariagaucha.com.br',
    };
    const payload = buildCommercialLeadPayload(draft);
    assert.equal(payload.Empresa, 'Cervejaria Gaúcha');
    assert.equal(payload['Telefone de contato'], '(51) 98574-7069');
    assert.equal(payload['E-mail'], 'contato@cervejariagaucha.com.br');
    assert.equal(payload._replyto, 'contato@cervejariagaucha.com.br');
    assert.equal(payload._captcha, 'false');
    assert.ok(payload._subject.includes('Cervejaria Gaúcha'));

    const mailto = buildCommercialLeadMailtoUrl(draft);
    assert.ok(mailto.startsWith(`mailto:${REFRIMAQ_EMAIL}?subject=`));
    assert.ok(decodeURIComponent(mailto).includes('(51) 98574-7069'));
    assert.ok(decodeURIComponent(mailto).includes('contato@cervejariagaucha.com.br'));

    const wa = buildCommercialLeadWhatsAppUrl(draft);
    assert.ok(wa.startsWith('https://wa.me/5551985747069?text='));
  });

  await test('submits AJAX POST to FormSubmit for cotacoes@refrimaqrs.com.br on valid draft', async () => {
    let calledUrl = '';
    let calledBody = '';
    const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calledUrl = String(input);
      calledBody = String(init?.body ?? '');
      return {
        ok: true,
        json: async () => ({ success: 'true', message: 'The form was submitted successfully.' }),
      } as Response;
    }) as typeof fetch;

    const res = await submitCommercialLead(
      {
        companyName: 'Distribuidora Chopp RS',
        phone: '5133445566',
        email: 'compras@chopprs.com.br',
      },
      mockFetch
    );

    assert.equal(res.ok, true);
    assert.equal(calledUrl, 'https://formsubmit.co/ajax/cotacoes@refrimaqrs.com.br');
    const parsed = JSON.parse(calledBody) as Record<string, string>;
    assert.equal(parsed.Empresa, 'Distribuidora Chopp RS');
    assert.equal(parsed['Telefone de contato'], '(51) 3344-5566');
    assert.equal(parsed['E-mail'], 'compras@chopprs.com.br');
    assert.ok(res.message.includes(REFRIMAQ_EMAIL));
  });

  await test('silently drops honeypot spam without calling network', async () => {
    let networkCalled = false;
    const mockFetch = (async () => {
      networkCalled = true;
      throw new Error('Should not be called');
    }) as unknown as typeof fetch;

    const res = await submitCommercialLead(
      {
        companyName: 'Spam Bot',
        phone: '51999998888',
        email: 'bot@spam.test',
        honeypot: 'http://spam.link',
      },
      mockFetch
    );
    assert.equal(res.ok, true);
    assert.equal(networkCalled, false);
  });

  await test('handles activation-pending and network failure gracefully with mailto fallback', async () => {
    const activationFetch = (async () =>
      ({
        ok: true,
        json: async () => ({
          success: 'false',
          message: 'This form needs Activation. We have sent you an email containing an Activate Form link.',
        }),
      }) as Response) as typeof fetch;

    const resAct = await submitCommercialLead(
      {
        companyName: 'Bar do Centro',
        phone: '51991112222',
        email: 'bar@centro.com.br',
      },
      activationFetch
    );
    assert.equal(resAct.ok, false);
    assert.equal(resAct.needsActivation, true);
    assert.ok(resAct.mailtoUrl.startsWith(`mailto:${REFRIMAQ_EMAIL}`));

    const failFetch = (async () => {
      throw new Error('Network offline');
    }) as unknown as typeof fetch;

    const resFail = await submitCommercialLead(
      {
        companyName: 'Bar do Centro',
        phone: '51991112222',
        email: 'bar@centro.com.br',
      },
      failFetch
    );
    assert.equal(resFail.ok, false);
    assert.ok(resFail.mailtoUrl.startsWith(`mailto:${REFRIMAQ_EMAIL}`));
    assert.ok(resFail.whatsappUrl.startsWith('https://wa.me/'));
  });

  console.log(`All ${passed} commercialLeadEngine tests passed!`);
}

run();
