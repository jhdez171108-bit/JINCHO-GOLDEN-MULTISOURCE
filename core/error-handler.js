'use strict';

class ProviderError extends Error {
  constructor(message, code, providerId) {
    super(message);
    this.name = 'ProviderError';
    this.code = code || 'PROVIDER_ERROR';
    this.providerId = providerId || null;
  }
}

function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new ProviderError(`Timeout tras ${ms} ms${label ? ' en ' + label : ''}`, 'TIMEOUT', label)), ms);
    if (timer && typeof timer.unref === 'function') timer.unref();
  });
  return Promise.race([Promise.resolve(promise), timeout]).finally(() => clearTimeout(timer));
}

function describeError(err) {
  if (!err) return { message: 'Error desconocido', code: 'PROVIDER_ERROR' };
  return {
    message: err.message ? String(err.message) : String(err),
    code: err.code ? String(err.code) : 'PROVIDER_ERROR'
  };
}

// Ejecuta una funcion de proveedor sin dejar que una excepcion o un timeout tumben el resto.
async function safeRun(fn, opts) {
  const options = opts || {};
  const timeoutMs = options.timeoutMs || 25000;
  const label = options.label || '';
  const started = Date.now();
  try {
    const value = await withTimeout(fn(), timeoutMs, label);
    return { ok: true, value, ms: Date.now() - started, error: null };
  } catch (err) {
    return { ok: false, value: null, ms: Date.now() - started, error: describeError(err) };
  }
}

module.exports = { ProviderError, withTimeout, safeRun, describeError };