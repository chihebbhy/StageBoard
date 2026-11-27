import { Router } from 'express';
import { prisma } from '../db.js';
import { HttpError, idParam } from '../http.js';
import { authenticate } from '../auth.js';

const router = Router();

// Public profile card (no email, no password) — visible to logged-in users, e.g. a company viewing a candidate.
router.get('/:id', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: idParam(req) },
    select: {
      id: true, name: true, role: true, avatarUrl: true, coverUrl: true, bio: true, createdAt: true,
      company: { select: { id: true, name: true, logoUrl: true } },
    },
  });
  if (!user) throw new HttpError(404, 'Utilisateur introuvable');
  res.json(user);
});

export default router;
