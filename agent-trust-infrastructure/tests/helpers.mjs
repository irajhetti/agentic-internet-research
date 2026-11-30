// Shared imports for the OATP prototype tests. Everything is synthetic and local.
export { createWorld, quote, checkout, SHOP, OTHER_SHOP, T0, DAY } from '../prototype/src/world.js';
export { Agent, MandateViolation } from '../prototype/src/agent.js';
export { genKey, jwsSign, jwsVerify, sha256b64u, thumbprint, fromB64u } from '../prototype/src/crypto.js';
export { issueSdJwt, parseSdJwt, processDisclosures, present } from '../prototype/src/sdjwt.js';
export { parseList } from '../prototype/src/sf.js';
export { discoverPolicy, effectiveRequirements, validatePolicy, loadSchema, loadExample, BASELINE } from '../prototype/src/policy.js';
export { validate } from '../prototype/src/schema.js';
export { issueDelegation, issueAssessment, issueOperatorCredential, onboardOperator, Operator, Principal, issueIdentity } from '../prototype/src/parties.js';

import { parseList as pl } from '../prototype/src/sf.js';
import { parseSdJwt as ps } from '../prototype/src/sdjwt.js';
import { fromB64u as fb } from '../prototype/src/crypto.js';

/** Names of the claims disclosed in an Agent-Credential header, per credential vct. */
export function disclosedClaims(header) {
  return pl(header ?? '').map((it) => {
    const c = ps(it.value);
    return { vct: c.payload.vct, names: c.disclosures.map((d) => JSON.parse(fb(d))[1]) };
  });
}

/** Transport that records every request a merchant receives, then forwards. */
export function recordingTransport(w, sink) {
  return (req, origin) => { sink.push({ origin, req: structuredClone({ ...req, body: req.body?.toString() }) }); return w.env.transport(req, origin); };
}
