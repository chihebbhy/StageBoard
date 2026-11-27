import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { openapi } from './openapi.js';
import { errorHandler } from './http.js';
import authRoutes from './routes/auth.js';
import companyRoutes from './routes/companies.js';
import offerRoutes from './routes/offers.js';
import applicationRoutes from './routes/applications.js';
import userRoutes from './routes/users.js';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/users', userRoutes);

app.get('/api-docs.json', (_req, res) => res.json(openapi));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.use((_req, res) => res.status(404).json({ message: 'Route introuvable' }));
app.use(errorHandler);
