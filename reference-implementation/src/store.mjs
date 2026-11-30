// State and secrets. Everything lives in the runtime data directory (gitignored), created on
// first run: secrets.json (0600) holds the demo customer password and the demo agent's Ed25519
// key; state.json holds the shop state. Tokens, codes and session ids are stored only as SHA-256.
// shortcut: whole-file JSON writes after each change; fine for a sandbox, use a database with
// transactions for anything multi-process or high-volume.
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CLIENTS, DEMO_USER, PRODUCTS } from './data.mjs';

const seed = () => ({
  products: Object.fromEntries(PRODUCTS.map((p) => [p.id, { ...p }])),
  users: { [DEMO_USER.id]: structuredClone(DEMO_USER) },
  clients: Object.fromEntries(CLIENTS.map((c) => [c.client_id, { ...c }])),
  slot_bookings: {},
  sessions: {}, auth_requests: {}, codes: {}, tokens: {}, grants: {},
  carts: {}, checkouts: {}, orders: {}, approvals: {}, idempotency: {},
});

export function openStore(dataDir, { humanPassword } = {}) {
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const secretsPath = join(dataDir, 'secrets.json');
  if (!existsSync(secretsPath)) {
    const { privateKey } = generateKeyPairSync('ed25519');
    const secrets = {
      note: 'Generated at first run. Sandbox only. Never commit this file.',
      human_password: randomBytes(12).toString('base64url'),
      demo_agent_private_jwk: privateKey.export({ format: 'jwk' }),
    };
    writeFileSync(secretsPath, JSON.stringify(secrets, null, 2), { mode: 0o600 });
  }
  const secrets = JSON.parse(readFileSync(secretsPath, 'utf8'));
  if (humanPassword) secrets.human_password = humanPassword;

  const statePath = join(dataDir, 'state.json');
  const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : seed();
  const save = () => {
    writeFileSync(statePath + '.tmp', JSON.stringify(state), { mode: 0o600 });
    renameSync(statePath + '.tmp', statePath);
  };
  save();
  return { state, secrets, save, dataDir };
}
