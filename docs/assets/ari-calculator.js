// Agent Readiness Index calculator. The form is rendered at build time; this only computes.
// Unknown capabilities are never guessed: the score is a range from "unknown = absent" (the headline
// figure) to "unknown = present", plus how much of the index is actually known.
const form = document.getElementById('ari-calc');
if (form) {
  const data = JSON.parse(document.getElementById('ari-data').textContent);
  const out = document.getElementById('ari-result');
  const fmt = (n) => (Math.round(n * 10) / 10).toString();
  const compute = () => {
    const profile = form.elements.profile.value;
    let wSum = 0, low = 0, high = 0, known = 0, total = 0;
    for (const cat of data.categories) {
      const w = Number(cat.weights[profile] ?? 0);
      const vals = cat.capabilities.map((id) => form.elements[`cap-${id}`].value).filter((v) => v !== 'na');
      if (!w || !vals.length) continue;
      const yes = vals.filter((v) => v === 'yes').length;
      const unknown = vals.filter((v) => v === 'unknown').length;
      wSum += w;
      low += (w * yes) / vals.length;
      high += (w * (yes + unknown)) / vals.length;
      known += vals.length - unknown;
      total += vals.length;
    }
    if (!wSum) {
      out.innerHTML = 'No weighted, applicable capabilities for this profile.';
      return;
    }
    const lo = (100 * low) / wSum, hi = (100 * high) / wSum;
    out.innerHTML = `Score: <strong>${fmt(lo)}</strong> / 100` +
      (hi > lo ? `<br>Range if unknowns turn out present: ${fmt(lo)} to ${fmt(hi)}` : '') +
      `<br>Known: ${known} of ${total} applicable capabilities (${fmt((100 * known) / total)}%)`;
  };
  form.addEventListener('change', compute);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(compute));
  form.hidden = false;
  compute();
}
