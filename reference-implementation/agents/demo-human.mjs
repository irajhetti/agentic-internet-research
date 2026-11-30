// A scripted stand-in for the customer, used by the demo and the tests. It does only what a
// person would do in a browser: sign in, read the consent page, choose limits, press Allow or
// Deny, and approve or deny orders waiting for them. It never shares its session with agents
// except when an html agent hands the browser over (the person takes the keyboard).
import { Browser, parseForms } from './lib.mjs';

export function demoHuman({ baseUrl, password, approveOrders = true }) {
  const browser = new Browser(baseUrl, 'DemoHuman/0.1 (simulated person; sandbox)');

  async function signIn(b = browser) {
    const page = await b.get('/login');
    const form = parseForms(page.text).find((f) => f.action === '/login');
    const r = await b.submit(form, { username: 'demo', password });
    if (r.status !== 302 || r.location.includes('failed')) throw new Error('demo human could not sign in');
  }

  // Returns the redirect URL the browser would follow back to the agent (with code or error).
  async function consent(authorizeUrl, { approve = true, scopes, perOrder = '20.00', period = '60.00', expiryDays = '7' } = {}) {
    let r = await browser.get(authorizeUrl);
    if (r.status === 302 && r.location.startsWith('/login')) {
      await signIn();
      r = await browser.get(authorizeUrl);
    }
    if (r.status === 302) return r.location;
    const form = parseForms(r.text).find((f) => f.action === '/oauth/consent');
    if (!form) throw new Error(`no consent form (HTTP ${r.status})`);
    const overrides = { per_order_limit: perOrder, period_limit: period, expiry_days: expiryDays };
    if (scopes) overrides.scope = scopes;
    const res = await browser.submit(form, overrides, ['action', approve ? 'approve' : 'deny']);
    return res.location;
  }

  // approvalIds: decide only these (the ones the agent says it is waiting on); omitted, every pending one.
  async function decidePending(approve = approveOrders, approvalIds) {
    const page = await browser.get('/account/approvals');
    const forms = parseForms(page.text).filter((f) => f.action.startsWith('/account/approvals/') && (!approvalIds || approvalIds.includes(f.action.split('/').pop())));
    for (const f of forms) await browser.submit(f, {}, ['decision', approve ? 'approve' : 'deny']);
    return forms.length;
  }

  async function revokeAgents() {
    const page = await browser.get('/account/agents');
    const forms = parseForms(page.text).filter((f) => f.action.endsWith('/revoke'));
    for (const f of forms) await browser.submit(f);
    return forms.length;
  }

  return { browser, signIn, consent, decidePending, revokeAgents, confirm: async () => true };
}
