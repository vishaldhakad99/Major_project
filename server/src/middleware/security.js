const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strip MongoDB `$` operators and prototype-pollution keys.
 */
export function sanitizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }
  return value;
}

export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    const cleanQuery = sanitizeValue(req.query);
    for (const key of Object.keys(req.query)) {
      if (!(key in cleanQuery)) {
        delete req.query[key];
      } else {
        req.query[key] = cleanQuery[key];
      }
    }
  }
  if (req.params && typeof req.params === 'object') {
    const cleanParams = sanitizeValue(req.params);
    for (const key of Object.keys(req.params)) {
      if (!(key in cleanParams)) {
        delete req.params[key];
      } else {
        req.params[key] = cleanParams[key];
      }
    }
  }
  next();
}

export function escapeRegex(input = '') {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function pickFields(source, allowedFields) {
  const result = {};
  if (!source || typeof source !== 'object') return result;
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
}
