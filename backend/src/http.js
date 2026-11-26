export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const checks = {
  string: (v) => typeof v === 'string' && v.trim() !== '',
  int: (v) => Number.isInteger(v) && v >= 0,
  date: (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v)),
  url: (v) => typeof v === 'string' && /^https?:\/\/\S+$/.test(v),
  email: (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
};

/**
 * Picks the allowed fields from `body` and validates them.
 * Field names ending with `?` are optional (null/undefined/'' allowed).
 * With partial=true (PUT), missing required fields are skipped instead of rejected.
 */
export function pick(body = {}, spec, partial = false) {
  const out = {};
  for (const [key, type] of Object.entries(spec)) {
    const optional = key.endsWith('?');
    const name = optional ? key.slice(0, -1) : key;
    const value = body[name];
    const empty = value === undefined || value === null || value === '';
    if (empty) {
      if (optional) { if (name in body) out[name] = null; continue; }
      if (partial && !(name in body)) continue;
      throw new HttpError(400, `Le champ "${name}" est obligatoire`);
    }
    const ok = Array.isArray(type) ? type.includes(value) : checks[type](value);
    if (!ok) throw new HttpError(400, `Le champ "${name}" est invalide`);
    out[name] = type === 'date' ? new Date(value) : typeof value === 'string' ? value.trim() : value;
  }
  return out;
}

export function idParam(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Identifiant invalide');
  return id;
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.code === 'P2002') return res.status(409).json({ message: 'Cette ressource existe déjà' });
  if (err.code === 'P2025') return res.status(404).json({ message: 'Ressource introuvable' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'JSON invalide' });
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
}
