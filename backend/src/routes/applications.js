import { Router } from 'express';
import { prisma } from '../db.js';
import { HttpError, idParam, pick } from '../http.js';
import { authenticate, requireRole } from '../auth.js';

const router = Router();
router.use(authenticate);

const include = {
  offer: { include: { company: { select: { id: true, name: true, ownerId: true, logoUrl: true } } } },
  student: { select: { id: true, name: true, email: true, avatarUrl: true } },
};

const isStudentOwner = (app, user) => user.role === 'STUDENT' && app.studentId === user.id;
const isCompanyOwner = (app, user) => user.role === 'COMPANY' && app.offer.company.ownerId === user.id;

async function findApplication(id, user) {
  const app = await prisma.application.findUnique({ where: { id }, include });
  if (!app) throw new HttpError(404, 'Candidature introuvable');
  if (user.role !== 'ADMIN' && !isStudentOwner(app, user) && !isCompanyOwner(app, user)) {
    throw new HttpError(403, 'Accès refusé');
  }
  return app;
}

router.get('/', async (req, res) => {
  const { id, role } = req.user;
  const where = role === 'STUDENT' ? { studentId: id } : role === 'COMPANY' ? { offer: { company: { ownerId: id } } } : {};
  if (req.query.status) Object.assign(where, pick(req.query, { status: ['PENDING', 'ACCEPTED', 'REJECTED'] }));
  res.json(await prisma.application.findMany({ where, include, orderBy: { createdAt: 'desc' } }));
});

router.get('/:id', async (req, res) => {
  res.json(await findApplication(idParam(req), req.user));
});

router.post('/', requireRole('STUDENT'), async (req, res) => {
  const data = pick(req.body, { offerId: 'int', coverLetter: 'string', cvUrl: 'url' });
  const offer = await prisma.offer.findUnique({ where: { id: data.offerId } });
  if (!offer) throw new HttpError(404, 'Offre introuvable');
  if (offer.deadline < new Date()) throw new HttpError(400, 'La date limite de cette offre est dépassée');
  const app = await prisma.application.create({ data: { ...data, studentId: req.user.id }, include });
  res.status(201).json(app);
});

// Students edit their own pending application; the company (or an admin) decides once: PENDING -> ACCEPTED | REJECTED.
router.put('/:id', async (req, res) => {
  const id = idParam(req);
  const app = await findApplication(id, req.user);
  let data;
  if (isStudentOwner(app, req.user)) {
    if (app.status !== 'PENDING') throw new HttpError(400, 'Une candidature traitée ne peut plus être modifiée');
    data = pick(req.body, { coverLetter: 'string', cvUrl: 'url' }, true);
  } else {
    if (app.status !== 'PENDING') throw new HttpError(400, 'Cette candidature a déjà été traitée');
    data = pick(req.body, { status: ['ACCEPTED', 'REJECTED'] });
  }
  res.json(await prisma.application.update({ where: { id }, data, include }));
});

router.delete('/:id', async (req, res) => {
  const id = idParam(req);
  const app = await findApplication(id, req.user);
  if (isCompanyOwner(app, req.user)) throw new HttpError(403, 'Seul le candidat peut retirer sa candidature');
  await prisma.application.delete({ where: { id } });
  res.status(204).end();
});

export default router;
