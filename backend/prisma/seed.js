// Idempotent demo data: safe to run on every container start.
// Existing rows are kept; only missing users, companies, offers and applications are created.
import bcrypt from 'bcryptjs';
import { prisma } from '../src/db.js';

const DAY = 24 * 3600 * 1000;
const inDays = (n) => new Date(Date.now() + n * DAY);
const password = await bcrypt.hash('password123', 10);
const avatar = (n) => `https://i.pravatar.cc/300?img=${n}`;
// Logos and covers are served by the frontend (frontend/public/demo) so the demo also works offline.
const PUBLIC_URL = process.env.PUBLIC_URL ?? 'http://localhost:4200';
const cover = (slug) => `${PUBLIC_URL}/demo/cover-${slug}.svg`;
const logo = (slug) => `${PUBLIC_URL}/demo/logo-${slug}.svg`;

// shortcut: images are only filled while empty, so a picture a user removed comes back on restart; track a "seeded" flag if that matters.
async function user(email, name, role, profile = {}) {
  const u = await prisma.user.upsert({ where: { email }, update: {}, create: { email, name, role, password, ...profile } });
  return u.avatarUrl || !profile.avatarUrl ? u : prisma.user.update({ where: { id: u.id }, data: profile });
}

await user('admin@jobboard.tn', 'Administrateur', 'ADMIN', { avatarUrl: avatar(68), coverUrl: cover('admin'), bio: 'Modération de la plateforme StageBoard.' });

const students = {
  sarra: await user('etudiant@jobboard.tn', 'Sarra Ben Ali', 'STUDENT', { avatarUrl: avatar(47), coverUrl: cover('sarra'), bio: 'Étudiante en génie logiciel à l\'INSAT. Angular, Node.js et un faible pour les interfaces soignées.' }),
  ahmed: await user('ahmed@jobboard.tn', 'Ahmed Trabelsi', 'STUDENT', { avatarUrl: avatar(12), coverUrl: cover('ahmed'), bio: 'Futur ingénieur DevOps. Docker, Kubernetes et automatisation de tout ce qui bouge.' }),
  yasmine: await user('yasmine@jobboard.tn', 'Yasmine Gharbi', 'STUDENT', { avatarUrl: avatar(45), coverUrl: cover('yasmine'), bio: 'Master data science à Sfax. Python, SQL et visualisation de données.' }),
  mehdi: await user('mehdi@jobboard.tn', 'Mehdi Jaziri', 'STUDENT', { avatarUrl: avatar(13), bio: 'Développeur mobile Flutter, cherche un stage d\'été.' }),
  ines: await user('ines@jobboard.tn', 'Inès Chaabane', 'STUDENT', { avatarUrl: avatar(44), coverUrl: cover('ines'), bio: 'UI/UX et front-end. Figma le matin, CSS l\'après-midi.' }),
  omar: await user('omar@jobboard.tn', 'Omar Hammami', 'STUDENT', { avatarUrl: avatar(15), bio: 'Cybersécurité et réseaux, CTF le week-end.' }),
  nour: await user('nour@jobboard.tn', 'Nour Ayari', 'STUDENT', { avatarUrl: avatar(49), coverUrl: cover('nour'), bio: 'Double compétence finance et informatique, intéressée par la fintech.' }),
  karim: await user('karim@jobboard.tn', 'Karim Mansouri', 'STUDENT', { avatarUrl: avatar(53), bio: 'Systèmes embarqués et IoT, ENIM Monastir.' }),
};

const companies = [
  {
    owner: ['rh@techcorp.tn', 'RH TechCorp', 32], name: 'TechCorp', city: 'Tunis', sector: 'Logiciel', size: '51-200', foundedYear: 2011,
    website: 'https://techcorp.example.com', description: 'Éditeur de logiciels spécialisé dans le web et le cloud.\nNos équipes produit construisent des applications SaaS utilisées dans toute l\'Afrique du Nord.',
    offers: [
      { title: 'Stage PFE – Développeur Angular', description: 'Développement d\'un tableau de bord Angular connecté à une API REST : graphiques, filtres, tests unitaires et revue de code en équipe.', location: 'Tunis', durationMonths: 6, stipend: 800, deadline: 21 },
      { title: 'Stage d\'été – DevOps', description: 'Conteneurisation et CI/CD avec Docker et GitHub Actions. Mise en place de pipelines de déploiement et de monitoring.', location: 'Sousse', durationMonths: 2, stipend: null, deadline: 21 },
      { title: 'Stage – Développeur back-end Node.js', description: 'Conception d\'API REST avec Express et PostgreSQL, sécurité JWT et documentation OpenAPI.', location: 'Tunis', durationMonths: 4, stipend: 600, deadline: 4 },
    ],
  },
  {
    owner: ['rh@datawave.tn', 'RH DataWave', 33], name: 'DataWave', city: 'Sfax', sector: 'Data & IA', size: '11-50', foundedYear: 2018,
    website: 'https://datawave.example.com', description: 'Cabinet spécialisé en data engineering et en intelligence artificielle appliquée à l\'industrie.',
    offers: [
      { title: 'Stage PFE – Data Scientist', description: 'Modèles de prévision de la demande à partir de données de ventes : nettoyage, feature engineering, scikit-learn et mise en production.', location: 'Sfax', durationMonths: 6, stipend: 900, deadline: 30 },
      { title: 'Stage – Data Engineer', description: 'Construction de pipelines ETL avec Airflow et dbt vers un entrepôt de données cloud.', location: 'Sfax', durationMonths: 4, stipend: 700, deadline: 12 },
      { title: 'Stage d\'été – Analyste BI', description: 'Création de tableaux de bord Power BI pour les équipes commerciales.', location: 'Télétravail', durationMonths: 2, stipend: 400, deadline: -3 },
    ],
  },
  {
    owner: ['rh@cloudnova.tn', 'RH CloudNova', 59], name: 'CloudNova', city: 'Sousse', sector: 'Cloud & DevOps', size: '201-500', foundedYear: 2009,
    website: 'https://cloudnova.example.com', description: 'Hébergeur et intégrateur cloud : infrastructures managées, Kubernetes et sécurité pour les PME.',
    offers: [
      { title: 'Stage PFE – Ingénieur Kubernetes', description: 'Industrialisation du déploiement de clusters Kubernetes avec Terraform et ArgoCD.', location: 'Sousse', durationMonths: 6, stipend: 1000, deadline: 25 },
      { title: 'Stage – Cybersécurité SOC', description: 'Participation à la surveillance du SOC : analyse d\'alertes, règles SIEM et rapports d\'incidents.', location: 'Sousse', durationMonths: 3, stipend: 500, deadline: 9 },
    ],
  },
  {
    owner: ['rh@finsmart.tn', 'RH FinSmart', 60], name: 'FinSmart', city: 'Tunis', sector: 'Fintech', size: '11-50', foundedYear: 2020,
    website: 'https://finsmart.example.com', description: 'Startup fintech qui simplifie le paiement mobile pour les commerçants.',
    offers: [
      { title: 'Stage – Développeur mobile Flutter', description: 'Nouvelles fonctionnalités de notre application de paiement : écrans, intégration API et tests.', location: 'Tunis', durationMonths: 4, stipend: 700, deadline: 18 },
      { title: 'Stage PFE – Détection de fraude', description: 'Modèle de détection d\'anomalies sur les transactions en temps réel.', location: 'Tunis', durationMonths: 6, stipend: 1100, deadline: 40 },
      { title: 'Stage – Product Designer', description: 'Recherche utilisateur, maquettes Figma et design system de l\'application.', location: 'Hybride', durationMonths: 3, stipend: 500, deadline: 2 },
    ],
  },
  {
    owner: ['rh@greenlink.tn', 'RH GreenLink', 61], name: 'GreenLink', city: 'Monastir', sector: 'Énergie & environnement', size: '1-10', foundedYear: 2022,
    website: 'https://greenlink.example.com', description: 'Capteurs connectés et plateforme de suivi de la consommation énergétique des bâtiments.',
    offers: [
      { title: 'Stage PFE – IoT et systèmes embarqués', description: 'Firmware ESP32, protocole MQTT et remontée des mesures vers notre plateforme.', location: 'Monastir', durationMonths: 6, stipend: 600, deadline: 28 },
      { title: 'Stage – Développeur full-stack', description: 'Tableaux de bord de consommation en Angular et API Node.js.', location: 'Monastir', durationMonths: 4, stipend: 450, deadline: 15 },
    ],
  },
  {
    owner: ['rh@medisoft.tn', 'RH MediSoft', 62], name: 'MediSoft', city: 'Ariana', sector: 'Santé', size: '500+', foundedYear: 1998,
    website: 'https://medisoft.example.com', description: 'Logiciels de gestion hospitalière et dossiers patients informatisés.',
    offers: [
      { title: 'Stage – QA et tests automatisés', description: 'Écriture de tests end-to-end avec Playwright et intégration dans la CI.', location: 'Ariana', durationMonths: 3, stipend: 500, deadline: 20 },
      { title: 'Stage PFE – Interopérabilité HL7 FHIR', description: 'Connecteur FHIR entre notre logiciel et les laboratoires partenaires.', location: 'Ariana', durationMonths: 6, stipend: 900, deadline: 35 },
      { title: 'Stage d\'été – Support applicatif', description: 'Accompagnement des utilisateurs et rédaction de la documentation.', location: 'Ariana', durationMonths: 1, stipend: null, deadline: 7 },
    ],
  },
];

const offers = {};
for (const { owner: [email, ownerName, img], offers: list, ...info } of companies) {
  const owner = await user(email, ownerName, 'COMPANY', { avatarUrl: avatar(img), bio: `Recrutement des stagiaires chez ${info.name}.` });
  const slug = info.name.toLowerCase();
  const visuals = { logoUrl: logo(slug), coverUrl: cover(slug) };
  let company = await prisma.company.findUnique({ where: { ownerId: owner.id } });
  if (!company) company = await prisma.company.create({ data: { ...info, ...visuals, ownerId: owner.id } });
  else if (!company.logoUrl && !company.sector) company = await prisma.company.update({ where: { id: company.id }, data: { ...info, ...visuals } });

  for (const { deadline, ...o } of list) {
    const existing = await prisma.offer.findFirst({ where: { companyId: company.id, title: o.title } });
    offers[o.title] = existing ?? (await prisma.offer.create({ data: { ...o, deadline: inDays(deadline), companyId: company.id } }));
  }
}

// [student, offer title, status, cover letter]
const applications = [
  ['sarra', 'Stage PFE – Développeur Angular', 'PENDING', 'Étudiante en génie logiciel, je développe en Angular depuis deux ans et souhaite réaliser mon PFE au sein de TechCorp.'],
  ['ahmed', 'Stage d\'été – DevOps', 'ACCEPTED', 'Passionné par le DevOps, j\'ai déjà automatisé le déploiement de plusieurs projets universitaires avec Docker.'],
  ['ahmed', 'Stage PFE – Ingénieur Kubernetes', 'PENDING', 'Je prépare la certification CKA et j\'administre un cluster k3s personnel : ce PFE correspond exactement à mon projet.'],
  ['yasmine', 'Stage PFE – Data Scientist', 'PENDING', 'Mon mémoire de master porte sur la prévision de séries temporelles, je serais ravie de l\'appliquer à vos données.'],
  ['yasmine', 'Stage – Data Engineer', 'ACCEPTED', 'J\'ai construit un pipeline Airflow pour un projet de fin d\'année et je souhaite approfondir le data engineering.'],
  ['yasmine', 'Stage d\'été – Analyste BI', 'REJECTED', 'Utilisatrice quotidienne de Power BI, je peux rapidement produire des tableaux de bord utiles aux équipes.'],
  ['mehdi', 'Stage – Développeur mobile Flutter', 'PENDING', 'J\'ai publié deux applications Flutter sur le Play Store et je cherche un stage pour progresser en équipe.'],
  ['mehdi', 'Stage – Développeur full-stack', 'REJECTED', 'Curieux du full-stack, je souhaite compléter mes compétences mobiles par Angular et Node.js.'],
  ['ines', 'Stage – Product Designer', 'ACCEPTED', 'Mon portfolio présente trois études de cas complètes, de la recherche utilisateur au prototype Figma.'],
  ['ines', 'Stage PFE – Développeur Angular', 'PENDING', 'Front-end et design : je veux construire des interfaces Angular à la fois belles et accessibles.'],
  ['omar', 'Stage – Cybersécurité SOC', 'PENDING', 'Classé dans le top 10 national en CTF, je souhaite découvrir le travail d\'un SOC en conditions réelles.'],
  ['omar', 'Stage – Développeur back-end Node.js', 'REJECTED', 'Je m\'intéresse à la sécurité des API et souhaite développer des services Node.js robustes.'],
  ['nour', 'Stage PFE – Détection de fraude', 'PENDING', 'Ma double formation finance et informatique me permet de comprendre les enjeux métier de la fraude au paiement.'],
  ['nour', 'Stage PFE – Data Scientist', 'PENDING', 'Je souhaite appliquer mes connaissances en statistiques à des problématiques de prévision concrètes.'],
  ['karim', 'Stage PFE – IoT et systèmes embarqués', 'ACCEPTED', 'J\'ai réalisé une station météo connectée ESP32 + MQTT : votre sujet est la suite logique de ce projet.'],
  ['karim', 'Stage – QA et tests automatisés', 'PENDING', 'Rigoureux et méthodique, je souhaite découvrir l\'automatisation des tests dans un contexte critique comme la santé.'],
  ['sarra', 'Stage – Développeur full-stack', 'PENDING', 'Le suivi énergétique me tient à cœur et ce stage full-stack Angular/Node.js correspond à mon profil.'],
  ['mehdi', 'Stage d\'été – Support applicatif', 'ACCEPTED', 'Disponible tout l\'été, j\'aime expliquer et documenter les outils que j\'utilise.'],
  ['ines', 'Stage PFE – Interopérabilité HL7 FHIR', 'REJECTED', 'Intéressée par la santé numérique, je souhaite découvrir les standards d\'interopérabilité.'],
  ['omar', 'Stage PFE – Ingénieur Kubernetes', 'PENDING', 'La sécurité des clusters Kubernetes est le sujet que je veux approfondir pendant mon PFE.'],
];

for (const [who, title, status, coverLetter] of applications) {
  const studentId = students[who].id;
  const offerId = offers[title].id;
  await prisma.application.upsert({
    where: { studentId_offerId: { studentId, offerId } },
    update: {},
    create: { studentId, offerId, status, coverLetter, cvUrl: `https://example.com/cv-${who}.pdf` },
  });
}

console.log(`Seed OK: ${Object.keys(students).length} étudiants, ${companies.length} entreprises, ${Object.keys(offers).length} offres, ${applications.length} candidatures`);
await prisma.$disconnect();
