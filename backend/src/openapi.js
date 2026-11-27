// OpenAPI 3 description of the API, served by Swagger UI on /api-docs.
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema) => ({ content: { 'application/json': { schema } } });
const ok = (description, schema) => ({ description, ...(schema && json(schema)) });
const err = (description) => ({ description, ...json(ref('Error')) });
const body = (schema, description) => ({ required: true, description, ...json(schema) });
const idParam = (what) => ({ name: 'id', in: 'path', required: true, description: `Identifiant ${what}`, schema: { type: 'integer', example: 1 } });
const secured = [{ bearerAuth: [] }];

const E400 = err('Données invalides');
const E401 = err('Non authentifié (jeton absent, invalide ou expiré)');
const E403 = err('Accès refusé (rôle ou propriétaire incorrect)');
const E404 = err('Ressource introuvable');
const E409 = err('Conflit (doublon)');

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Internship Job Board API',
    version: '1.0.0',
    description:
      "API REST de la plateforme d'offres de stage. Trois rôles : **STUDENT** (postule), **COMPANY** (publie des offres et traite les candidatures), **ADMIN** (tous les droits).\n\n" +
      'Pour tester les routes protégées : `POST /api/auth/login` (ex. `rh@techcorp.tn` / `password123`), copiez le `token`, puis cliquez sur **Authorize**.',
  },
  servers: [{ url: '/', description: 'Serveur courant' }],
  tags: [
    { name: 'Auth', description: 'Inscription, connexion et profil' },
    { name: 'Companies', description: 'Entreprises (CRUD)' },
    { name: 'Offers', description: 'Offres de stage (CRUD)' },
    { name: 'Applications', description: 'Candidatures (CRUD)' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: { type: 'object', properties: { message: { type: 'string', example: 'Le champ "title" est obligatoire' } } },
      Role: { type: 'string', enum: ['STUDENT', 'COMPANY', 'ADMIN'] },
      ApplicationStatus: { type: 'string', enum: ['PENDING', 'ACCEPTED', 'REJECTED'] },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 2 },
          name: { type: 'string', example: 'Sarra Ben Ali' },
          email: { type: 'string', format: 'email', example: 'etudiant@jobboard.tn' },
          role: ref('Role'),
          avatarUrl: { type: 'string', format: 'uri', nullable: true, description: 'Photo de profil' },
          coverUrl: { type: 'string', format: 'uri', nullable: true, description: 'Image de couverture' },
          bio: { type: 'string', nullable: true, maxLength: 500 },
          company: { type: 'object', nullable: true, properties: { id: { type: 'integer' }, name: { type: 'string' } } },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      ProfileUpdate: {
        type: 'object',
        description: 'Mise à jour partielle du profil courant (tous les rôles). Une chaîne vide efface une image.',
        properties: {
          name: { type: 'string', example: 'Sarra Ben Ali' },
          avatarUrl: { type: 'string', format: 'uri', nullable: true, example: 'https://i.pravatar.cc/300?img=47' },
          coverUrl: { type: 'string', format: 'uri', nullable: true, example: 'https://picsum.photos/seed/sarra/1200/400' },
          bio: { type: 'string', nullable: true, maxLength: 500, example: 'Étudiante en génie logiciel, passionnée par le web.' },
        },
      },
      PublicProfile: {
        type: 'object',
        description: 'Profil public : sans email ni mot de passe.',
        properties: {
          id: { type: 'integer' }, name: { type: 'string' }, role: ref('Role'),
          avatarUrl: { type: 'string', nullable: true }, coverUrl: { type: 'string', nullable: true }, bio: { type: 'string', nullable: true },
          company: { type: 'object', nullable: true, properties: { id: { type: 'integer' }, name: { type: 'string' }, logoUrl: { type: 'string', nullable: true } } },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password', 'role'],
        properties: {
          name: { type: 'string', example: 'Ahmed Trabelsi' },
          email: { type: 'string', format: 'email', example: 'ahmed@example.com' },
          password: { type: 'string', minLength: 6, example: 'secret123' },
          role: { type: 'string', enum: ['STUDENT', 'COMPANY'] },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'etudiant@jobboard.tn' },
          password: { type: 'string', example: 'password123' },
        },
      },
      AuthResponse: { type: 'object', properties: { token: { type: 'string' }, user: ref('User') } },
      CompanyInput: {
        type: 'object',
        required: ['name', 'city'],
        properties: {
          name: { type: 'string', example: 'TechCorp' },
          city: { type: 'string', example: 'Tunis' },
          description: { type: 'string', nullable: true, example: 'Éditeur de logiciels' },
          website: { type: 'string', format: 'uri', nullable: true, example: 'https://techcorp.example.com' },
          sector: { type: 'string', nullable: true, example: 'Logiciel & SaaS' },
          size: { type: 'string', nullable: true, enum: ['1-10', '11-50', '51-200', '201-500', '500+'], description: 'Nombre de salariés' },
          foundedYear: { type: 'integer', nullable: true, minimum: 1800, example: 2012 },
          logoUrl: { type: 'string', format: 'uri', nullable: true, description: 'Logo' },
          coverUrl: { type: 'string', format: 'uri', nullable: true, description: 'Image de couverture' },
        },
      },
      Company: {
        allOf: [
          ref('CompanyInput'),
          {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 1 },
              ownerId: { type: 'integer', example: 3 },
              createdAt: { type: 'string', format: 'date-time' },
              _count: { type: 'object', properties: { offers: { type: 'integer' } } },
            },
          },
        ],
      },
      OfferInput: {
        type: 'object',
        required: ['title', 'description', 'location', 'durationMonths', 'deadline'],
        properties: {
          title: { type: 'string', example: 'Stage PFE – Développeur Angular' },
          description: { type: 'string', example: "Développement d'un tableau de bord Angular." },
          location: { type: 'string', example: 'Tunis' },
          durationMonths: { type: 'integer', minimum: 1, maximum: 12, example: 6 },
          stipend: { type: 'integer', nullable: true, description: 'Gratification mensuelle en TND (null = non rémunéré)', example: 800 },
          deadline: { type: 'string', format: 'date-time', description: 'Doit être dans le futur', example: '2027-01-31T00:00:00.000Z' },
        },
      },
      Offer: {
        allOf: [
          ref('OfferInput'),
          {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 1 },
              companyId: { type: 'integer', example: 1 },
              company: { type: 'object', properties: { id: { type: 'integer' }, name: { type: 'string' }, city: { type: 'string' } } },
              createdAt: { type: 'string', format: 'date-time' },
              _count: { type: 'object', properties: { applications: { type: 'integer' } } },
            },
          },
        ],
      },
      ApplicationInput: {
        type: 'object',
        required: ['offerId', 'coverLetter', 'cvUrl'],
        properties: {
          offerId: { type: 'integer', example: 1 },
          coverLetter: { type: 'string', example: 'Je suis très motivée par ce stage…' },
          cvUrl: { type: 'string', format: 'uri', example: 'https://drive.example.com/mon-cv.pdf' },
        },
      },
      ApplicationUpdate: {
        type: 'object',
        description: "L'étudiant propriétaire peut modifier `coverLetter`/`cvUrl` tant que la candidature est PENDING. L'entreprise (ou un admin) envoie uniquement `status` (`ACCEPTED` ou `REJECTED`) ; la décision est définitive : une candidature déjà traitée renvoie 400.",
        properties: {
          coverLetter: { type: 'string' },
          cvUrl: { type: 'string', format: 'uri' },
          status: ref('ApplicationStatus'),
        },
      },
      Application: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          coverLetter: { type: 'string' },
          cvUrl: { type: 'string', format: 'uri' },
          status: ref('ApplicationStatus'),
          offerId: { type: 'integer' },
          studentId: { type: 'integer' },
          offer: ref('Offer'),
          student: { type: 'object', properties: { id: { type: 'integer' }, name: { type: 'string' }, email: { type: 'string' } } },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'], summary: 'Créer un compte',
        description: 'Crée un compte STUDENT ou COMPANY (un compte ADMIN ne peut pas être créé via l\'API) et renvoie un JWT.',
        requestBody: body(ref('RegisterInput')),
        responses: { 201: ok('Compte créé', ref('AuthResponse')), 400: E400, 409: err('Email déjà utilisé') },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Se connecter', description: 'Vérifie les identifiants et renvoie un JWT valable `JWT_EXPIRES_IN`.',
        requestBody: body(ref('LoginInput')),
        responses: { 200: ok('Connexion réussie', ref('AuthResponse')), 400: E400, 401: err('Identifiants incorrects') },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'], summary: 'Profil courant', description: "Renvoie l'utilisateur correspondant au jeton.", security: secured,
        responses: { 200: ok('Utilisateur', ref('User')), 401: E401 },
      },
      put: {
        tags: ['Auth'], summary: 'Modifier son profil', description: 'Tous les rôles : nom, photo de profil, image de couverture, bio.', security: secured,
        requestBody: body(ref('ProfileUpdate')),
        responses: { 200: ok('Profil modifié', ref('User')), 400: E400, 401: E401 },
      },
    },
    '/api/users/{id}': {
      parameters: [idParam("de l'utilisateur")],
      get: {
        tags: ['Auth'], summary: 'Profil public', description: 'Profil visible par les utilisateurs connectés (ex. une entreprise consultant un candidat).', security: secured,
        responses: { 200: ok('Profil', ref('PublicProfile')), 401: E401, 404: E404 },
      },
    },
    '/api/companies': {
      get: {
        tags: ['Companies'], summary: 'Lister les entreprises', description: 'Liste publique, triée par nom, avec le nombre d\'offres.',
        parameters: [{ name: 'search', in: 'query', required: false, description: 'Filtre sur le nom (insensible à la casse)', schema: { type: 'string' } }],
        responses: { 200: ok('Liste des entreprises', { type: 'array', items: ref('Company') }) },
      },
      post: {
        tags: ['Companies'], summary: 'Créer son entreprise', description: 'Réservé au rôle COMPANY. Un compte ne peut posséder qu\'une seule entreprise.', security: secured,
        requestBody: body(ref('CompanyInput')),
        responses: { 201: ok('Entreprise créée', ref('Company')), 400: E400, 401: E401, 403: E403, 409: err('Ce compte possède déjà une entreprise') },
      },
    },
    '/api/companies/{id}': {
      parameters: [idParam("de l'entreprise")],
      get: {
        tags: ['Companies'], summary: 'Détail d\'une entreprise', description: 'Renvoie l\'entreprise avec ses offres.',
        responses: { 200: ok('Entreprise', ref('Company')), 400: E400, 404: E404 },
      },
      put: {
        tags: ['Companies'], summary: 'Modifier une entreprise', description: 'Propriétaire ou ADMIN. Mise à jour partielle : seuls les champs envoyés sont modifiés.', security: secured,
        requestBody: body(ref('CompanyUpdate')),
        responses: { 200: ok('Entreprise modifiée', ref('Company')), 400: E400, 401: E401, 403: E403, 404: E404 },
      },
      delete: {
        tags: ['Companies'], summary: 'Supprimer une entreprise', description: 'Propriétaire ou ADMIN. Supprime aussi ses offres et leurs candidatures.', security: secured,
        responses: { 204: ok('Supprimée'), 401: E401, 403: E403, 404: E404 },
      },
    },
    '/api/offers': {
      get: {
        tags: ['Offers'], summary: 'Lister les offres', description: 'Liste publique, des plus récentes aux plus anciennes.',
        parameters: [
          { name: 'search', in: 'query', required: false, description: 'Recherche dans le titre, le lieu et la description', schema: { type: 'string' } },
          { name: 'companyId', in: 'query', required: false, description: 'Filtrer par entreprise', schema: { type: 'integer' } },
        ],
        responses: { 200: ok('Liste des offres', { type: 'array', items: ref('Offer') }) },
      },
      post: {
        tags: ['Offers'], summary: 'Publier une offre', description: 'Rôle COMPANY, avec un profil entreprise existant. L\'offre est rattachée à l\'entreprise du compte.', security: secured,
        requestBody: body(ref('OfferInput')),
        responses: { 201: ok('Offre créée', ref('Offer')), 400: E400, 401: E401, 403: E403 },
      },
    },
    '/api/offers/{id}': {
      parameters: [idParam("de l'offre")],
      get: {
        tags: ['Offers'], summary: 'Détail d\'une offre',
        description: 'Renvoie l\'offre et son entreprise.',
        responses: { 200: ok('Offre', ref('Offer')), 400: E400, 404: E404 },
      },
      put: {
        tags: ['Offers'], summary: 'Modifier une offre', description: 'Propriétaire de l\'entreprise ou ADMIN. Mise à jour partielle.', security: secured,
        requestBody: body(ref('OfferUpdate')),
        responses: { 200: ok('Offre modifiée', ref('Offer')), 400: E400, 401: E401, 403: E403, 404: E404 },
      },
      delete: {
        tags: ['Offers'], summary: 'Supprimer une offre', description: 'Propriétaire de l\'entreprise ou ADMIN. Supprime aussi les candidatures liées.', security: secured,
        responses: { 204: ok('Supprimée'), 401: E401, 403: E403, 404: E404 },
      },
    },
    '/api/applications': {
      get: {
        tags: ['Applications'], summary: 'Lister les candidatures',
        description: 'STUDENT : ses candidatures. COMPANY : les candidatures reçues sur ses offres. ADMIN : toutes.', security: secured,
        parameters: [{ name: 'status', in: 'query', required: false, description: 'Filtrer par statut', schema: ref('ApplicationStatus') }],
        responses: { 200: ok('Liste des candidatures', { type: 'array', items: ref('Application') }), 400: E400, 401: E401 },
      },
      post: {
        tags: ['Applications'], summary: 'Postuler à une offre', description: 'Rôle STUDENT. Une seule candidature par offre, avant la date limite.', security: secured,
        requestBody: body(ref('ApplicationInput')),
        responses: { 201: ok('Candidature créée', ref('Application')), 400: E400, 401: E401, 403: E403, 404: err('Offre introuvable'), 409: err('Déjà postulé à cette offre') },
      },
    },
    '/api/applications/{id}': {
      parameters: [idParam('de la candidature')],
      get: {
        tags: ['Applications'], summary: 'Détail d\'une candidature', description: 'Visible par le candidat, l\'entreprise concernée et l\'ADMIN.', security: secured,
        responses: { 200: ok('Candidature', ref('Application')), 401: E401, 403: E403, 404: E404 },
      },
      put: {
        tags: ['Applications'], summary: 'Modifier une candidature ou son statut', description: 'Voir le schéma `ApplicationUpdate` pour les règles selon le rôle.', security: secured,
        requestBody: body(ref('ApplicationUpdate')),
        responses: { 200: ok('Candidature modifiée', ref('Application')), 400: E400, 401: E401, 403: E403, 404: E404 },
      },
      delete: {
        tags: ['Applications'], summary: 'Retirer une candidature', description: 'Le candidat ou un ADMIN.', security: secured,
        responses: { 204: ok('Supprimée'), 401: E401, 403: E403, 404: E404 },
      },
    },
  },
};

// PUT bodies: same fields as the create schemas, all optional (partial update).
for (const name of ['Company', 'Offer']) {
  openapi.components.schemas[`${name}Update`] = {
    type: 'object',
    description: 'Mise à jour partielle : seuls les champs envoyés sont modifiés.',
    properties: openapi.components.schemas[`${name}Input`].properties,
  };
}
