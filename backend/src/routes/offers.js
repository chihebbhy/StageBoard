import { Router } from 'express';
import { prisma } from '../db.js';
import { HttpError, idParam, pick } from '../http.js';
import { authenticate, requireRole } from '../auth.js';
import { assertOwner } from './companies.js';

const router = Router();
const fields = {
  title: 'string', description: 'string', location: 'string',
  durationMonths: 'int', 'stipend?': 'int', deadline: 'date',
};
const withCompany = { company: { select: { id: true, name: true, city: true, ownerId: true, logoUrl: true, coverUrl: true, sector: true } } };

function checkOffer(data) {
  if (data.durationMonths !== undefined && (data.durationMonths < 1 || data.durationMonths > 12)) {
    throw new HttpError(400, 'La durée doit être comprise entre 1 et 12 mois');
  }
  if (data.deadline && data.deadline < new Date()) throw new HttpError(400, 'La date limite doit être dans le futur');
}

async function findOffer(id) {
  const offer = await prisma.offer.findUnique({ where: { id }, include: withCompany });
  if (!offer) throw new HttpError(404, 'Offre introuvable');
  return offer;
}

router.get('/', async (req, res) => {
  const { search, companyId } = req.query;
  const where = {};
  if (search) {
    where.OR = ['title', 'location', 'description'].map((f) => ({ [f]: { contains: String(search), mode: 'insensitive' } }));
  }
  if (companyId) where.companyId = Number(companyId) || -1;
  const offers = await prisma.offer.findMany({
    where,
    include: { ...withCompany, _count: { select: { applications: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(offers);
});

router.get('/:id', async (req, res) => {
  res.json(await findOffer(idParam(req)));
});

router.post('/', authenticate, requireRole('COMPANY'), async (req, res) => {
  const company = await prisma.company.findUnique({ where: { ownerId: req.user.id } });
  if (!company) throw new HttpError(400, "Créez d'abord le profil de votre entreprise");
  const data = pick(req.body, fields);
  checkOffer(data);
  const offer = await prisma.offer.create({ data: { ...data, companyId: company.id }, include: withCompany });
  res.status(201).json(offer);
});

router.put('/:id', authenticate, async (req, res) => {
  const id = idParam(req);
  assertOwner((await findOffer(id)).company, req.user);
  const data = pick(req.body, fields, true);
  checkOffer(data);
  res.json(await prisma.offer.update({ where: { id }, data, include: withCompany }));
});

router.delete('/:id', authenticate, async (req, res) => {
  const id = idParam(req);
  assertOwner((await findOffer(id)).company, req.user);
  await prisma.offer.delete({ where: { id } });
  res.status(204).end();
});

export default router;
