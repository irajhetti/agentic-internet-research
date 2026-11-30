// Client-side filtering for tables. Progressive enhancement: the filter form is hidden until this runs,
// so without JavaScript every row is simply shown.
for (const form of document.querySelectorAll('form[data-filter-for]')) {
  const table = document.getElementById(form.dataset.filterFor);
  const rows = [...table.tBodies[0].rows];
  const count = document.querySelector(`[data-count-for="${table.id}"]`);
  const search = form.querySelector('input[type="search"]');
  const selects = [...form.querySelectorAll('select')];
  const apply = () => {
    const words = (search?.value ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const r of rows) {
      const text = r.dataset.search ?? r.textContent.toLowerCase();
      const ok = words.every((w) => text.includes(w)) && selects.every((s) => !s.value || r.dataset[s.name] === s.value);
      r.hidden = !ok;
      if (ok) shown++;
    }
    if (count) count.textContent = `${shown} of ${rows.length} shown`;
  };
  form.addEventListener('input', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.hidden = false;
  apply();
}
