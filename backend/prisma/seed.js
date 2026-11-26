// Idempotent demo data: safe to run on every container start.
import bcrypt from 'bcryptjs';
import { prisma } from '../src/db.js';

const password = await bcrypt.hash('password123', 10);
const user = (email, name, role) =>
  prisma.user.upsert({ where: { email }, update: {}, create: { email, name, role, password } });

await user('admin@jobboard.tn', 'Administrateur', 'ADMIN');
const sarra = await user('etudiant@jobboard.tn', 'Sarra Ben Ali', 'STUDENT');
const ahmed = await user('ahmed@jobboard.tn', 'Ahmed Trabelsi', 'STUDENT');
const owner = await user('rh@techcorp.tn', 'RH TechCorp', 'COMPANY');

if (!(await prisma.company.findUnique({ where: { ownerId: owner.id } }))) {
  const inThreeWeeks = new Date(Date.now() + 21 * 24 * 3600 * 1000);
  await prisma.company.create({
    data: {
      name: 'TechCorp',
      city: 'Tunis',
      website: 'https://techcorp.example.com',
      description: 'Éditeur de logiciels spécialisé dans le web et le cloud.',
      ownerId: owner.id,
      offers: {
        create: [
          { title: 'Stage PFE – Développeur Angular', description: 'Développement d\'un tableau de bord Angular connecté à une API REST.', location: 'Tunis', durationMonths: 6, stipend: 800, deadline: inThreeWeeks,
            applications: { create: [{ studentId: sarra.id, cvUrl: 'https://example.com/cv-sarra.pdf', coverLetter: 'Étudiante en génie logiciel, je développe en Angular depuis deux ans et souhaite réaliser mon PFE au sein de TechCorp.' }] } },
          { title: 'Stage d\'été – DevOps', description: 'Conteneurisation et CI/CD avec Docker et GitHub Actions.', location: 'Sousse', durationMonths: 2, deadline: inThreeWeeks,
            applications: { create: [{ studentId: ahmed.id, status: 'ACCEPTED', cvUrl: 'https://example.com/cv-ahmed.pdf', coverLetter: "Passionné par le DevOps, j'ai déjà automatisé le déploiement de plusieurs projets universitaires avec Docker." }] } },
        ],
      },
    },
  });
}

console.log('Seed OK');
await prisma.$disconnect();
