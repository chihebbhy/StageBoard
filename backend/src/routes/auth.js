import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { HttpError, pick } from '../http.js';
import { authenticate, signToken } from '../auth.js';

const router = Router();
export const publicUser = ({ password, ...user }) => user;
const withCompany = { company: { select: { id: true, name: true } } };

router.post('/register', async (req, res) => {
  const data = pick(req.body, { name: 'string', email: 'email', password: 'string', role: ['STUDENT', 'COMPANY'] });
  if (data.password.length < 6) throw new HttpError(400, 'Le mot de passe doit contenir au moins 6 caractères');
  data.email = data.email.toLowerCase();
  data.password = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({ data, include: withCompany });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = pick(req.body, { email: 'email', password: 'string' });
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() }, include: withCompany });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Email ou mot de passe incorrect');
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get('/me', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, include: withCompany });
  if (!user) throw new HttpError(404, 'Utilisateur introuvable');
  res.json(publicUser(user));
});

// Every role edits its own profile: display name, profile picture, cover image and bio.
router.put('/me', authenticate, async (req, res) => {
  const data = pick(req.body, { name: 'string', 'avatarUrl?': 'url', 'coverUrl?': 'url', 'bio?': 'string' }, true);
  if (data.bio && data.bio.length > 500) throw new HttpError(400, 'La bio ne doit pas dépasser 500 caractères');
  const user = await prisma.user.update({ where: { id: req.user.id }, data, include: withCompany });
  res.json(publicUser(user));
});

export default router;
