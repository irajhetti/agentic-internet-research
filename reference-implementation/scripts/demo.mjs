// End-to-end demo: starts the fictional bakery on a free loopback port with a fresh runtime
// directory, runs the html agent and the api agent with a scripted customer, then verifies the
// audit log. Nothing leaves this machine.
import { rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run as runApi } from '../agents/api-agent.mjs';
import { demoHuman } from '../agents/demo-human.mjs';
import { run as runHtml } from '../agents/html-agent.mjs';
import { verifyAuditFile } from '../src/audit.mjs';
import { createApp } from '../src/server.mjs';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'runtime', 'demo');
rmSync(dataDir, { recursive: true, force: true });
const app = createApp({ dataDir });
const baseUrl = await app.listen(0);
console.log(`Harbour & Hearth Bakery (FICTIONAL sandbox) running at ${baseUrl}\n`);

const show = (name, r) => {
  console.log(`== ${name}: ${r.outcome}${r.failure_reason ? ` (${r.failure_reason})` : ''}`);
  console.log(`   steps ${r.steps}, HTTP requests ${r.requests}, ${r.duration_ms} ms${r.order_id ? `, order ${r.order_id}` : ''}`);
  r.log.forEach((s, i) => console.log(`   ${i + 1}. ${s}`));
  console.log();
};

const person = () => demoHuman({ baseUrl, password: app.ctx.secrets.human_password });
show('html-agent (reads pages, hands off to the person)', await runHtml({ baseUrl, product: 'sourdough', quantity: 2, human: person() }));
const human = person();
show('api-agent (OAuth + PKCE, signed requests, REST)', await runApi({ baseUrl, product: 'cinnamon', quantity: 1, human, privateJwk: app.ctx.secrets.demo_agent_private_jwk }));
show('api-agent lookup only (anonymous, unsigned)', await runApi({ baseUrl, product: 'rye', goal: 'lookup' }));

const auditPath = join(dataDir, 'audit.jsonl');
const v = verifyAuditFile(auditPath);
console.log(`Audit log data/runtime/demo/audit.jsonl: ${v.ok ? `OK, ${v.entries} entries, head ${v.head.slice(0, 16)}...` : `FAILED: ${v.error}`}`);
console.log('Verify again any time with: npm run audit:verify -- data/runtime/demo/audit.jsonl');
await app.close();
process.exit(v.ok ? 0 : 1);
