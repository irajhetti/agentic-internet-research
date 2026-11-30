// Minimal JSON Schema 2020-12 validator covering exactly the keywords the OATP schemas use.
// shortcut: `format` is treated as an annotation (the 2020-12 default); no $dynamicRef, no remote $ref.

const typeOf = (d) => (Array.isArray(d) ? 'array' : d === null ? 'null' : Number.isInteger(d) ? 'integer' : typeof d);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function validate(schema, data, root = schema) {
  const errors = [];
  const resolve = (ref) => ref.replace(/^#\//, '').split('/').reduce((o, k) => o?.[k], root);
  const v = (s, d, p) => {
    if (s === true || s === undefined) return;
    if (s === false) { errors.push(`${p}: not allowed`); return; }
    if (s.$ref) v(resolve(s.$ref), d, p);
    const t = typeOf(d);
    if (s.type && !(s.type === t || (s.type === 'number' && t === 'integer'))) { errors.push(`${p}: expected ${s.type}`); return; }
    if ('const' in s && !same(s.const, d)) errors.push(`${p}: must be ${JSON.stringify(s.const)}`);
    if (s.enum && !s.enum.some((e) => same(e, d))) errors.push(`${p}: not in enum`);
    if (t === 'string') {
      if (s.minLength !== undefined && [...d].length < s.minLength) errors.push(`${p}: too short`);
      if (s.maxLength !== undefined && [...d].length > s.maxLength) errors.push(`${p}: too long`);
      if (s.pattern && !new RegExp(s.pattern, 'u').test(d)) errors.push(`${p}: pattern`);
    }
    if (t === 'integer' || t === 'number') {
      if (s.minimum !== undefined && d < s.minimum) errors.push(`${p}: below minimum`);
      if (s.maximum !== undefined && d > s.maximum) errors.push(`${p}: above maximum`);
    }
    if (t === 'array') {
      if (s.minItems !== undefined && d.length < s.minItems) errors.push(`${p}: too few items`);
      if (s.maxItems !== undefined && d.length > s.maxItems) errors.push(`${p}: too many items`);
      if (s.uniqueItems && new Set(d.map((x) => JSON.stringify(x))).size !== d.length) errors.push(`${p}: items not unique`);
      if (s.items) d.forEach((x, i) => v(s.items, x, `${p}/${i}`));
    }
    if (t === 'object') {
      const keys = Object.keys(d);
      for (const r of s.required ?? []) if (!(r in d)) errors.push(`${p}: missing ${r}`);
      if (s.minProperties !== undefined && keys.length < s.minProperties) errors.push(`${p}: too few properties`);
      for (const k of keys) {
        if (s.propertyNames) v(s.propertyNames, k, `${p}/${k}(name)`);
        if (s.properties && k in s.properties) v(s.properties[k], d[k], `${p}/${k}`);
        else if ('additionalProperties' in s) v(s.additionalProperties, d[k], `${p}/${k}`);
      }
    }
    if (s.if) {
      const sub = validate(s.if, d, root);
      if (!sub.length) v(s.then, d, p); else v(s.else, d, p);
    }
  };
  v(schema, data, '');
  return errors;
}
