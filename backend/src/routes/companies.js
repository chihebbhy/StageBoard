import { Router } from 'express';
import { prisma } from '../db.js';
import { HttpError, idParam, pick } from '../http.js';
import { authenticate, requireRole } from '../auth.js';

const router = Router();
export const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'];
const fields = {
  name: 'string', city: 'string', 'description?': 'string', 'website?': 'url',
  'sector?': 'string', 'size?': COMPANY_SIZES, 'foundedYear?': 'int', 'logoUrl?': 'url', 'coverUrl?': 'url',
};

function checkCompany(data) {
  if (data.foundedYear != null && (data.foundedYear < 1800 || data.foundedYear > new Date().getFullYear())) {
    throw new HttpError(400, "L'année de création est invalide");
  }
  return data;
}

export function assertOwner(company, user) {
  if (user.role !== 'ADMIN' && company.ownerId !== user.id) throw new HttpError(403, 'Accès refusé');
}

async function findCompany(id) {
  const company = await prisma.company.findUnique({ where: { id } });
  if (!company) throw new HttpError(404, 'Entreprise introuvable');
  return company;
}

router.get('/', async (req, res) => {
  const search = req.query.search?.toString();
  const companies = await prisma.company.findMany({
    where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
    include: { _count: { select: { offers: true } } },
    orderBy: { name: 'asc' },
  });
  res.json(companies);
});

router.get('/:id', async (req, res) => {
  const company = await prisma.company.findUnique({
    where: { id: idParam(req) },
    include: { offers: { orderBy: { createdAt: 'desc' } } },
  });
  if (!company) throw new HttpError(404, 'Entreprise introuvable');
  res.json(company);
});

router.post('/', authenticate, requireRole('COMPANY'), async (req, res) => {
  const data = checkCompany(pick(req.body, fields));
  const company = await prisma.company.create({ data: { ...data, ownerId: req.user.id } });
  res.status(201).json(company);
});

router.put('/:id', authenticate, async (req, res) => {
  const id = idParam(req);
  assertOwner(await findCompany(id), req.user);
  const company = await prisma.company.update({ where: { id }, data: checkCompany(pick(req.body, fields, true)) });
  res.json(company);
});

router.delete('/:id', authenticate, async (req, res) => {
  const id = idParam(req);
  assertOwner(await findCompany(id), req.user);
  await prisma.company.delete({ where: { id } });
  res.status(204).end();
});

export default router;
