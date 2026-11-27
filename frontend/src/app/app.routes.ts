import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards';

const only = (...roles: string[]) => ({ canActivate: [authGuard, roleGuard], data: { roles } });

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'offers' },
  { path: 'login', loadComponent: () => import('./pages/auth/login').then((m) => m.LoginPage) },
  { path: 'register', loadComponent: () => import('./pages/auth/register').then((m) => m.RegisterPage) },

  { path: 'offers', loadComponent: () => import('./pages/offers/offer-list').then((m) => m.OfferList) },
  { path: 'offers/new', loadComponent: () => import('./pages/offers/offer-form').then((m) => m.OfferForm), ...only('COMPANY') },
  { path: 'offers/:id', loadComponent: () => import('./pages/offers/offer-detail').then((m) => m.OfferDetail) },
  { path: 'offers/:id/edit', loadComponent: () => import('./pages/offers/offer-form').then((m) => m.OfferForm), ...only('COMPANY', 'ADMIN') },
  { path: 'offers/:offerId/apply', loadComponent: () => import('./pages/applications/application-form').then((m) => m.ApplicationForm), ...only('STUDENT') },

  { path: 'companies', loadComponent: () => import('./pages/companies/company-list').then((m) => m.CompanyList) },
  { path: 'companies/new', loadComponent: () => import('./pages/companies/company-form').then((m) => m.CompanyForm), ...only('COMPANY') },
  { path: 'companies/:id', loadComponent: () => import('./pages/companies/company-detail').then((m) => m.CompanyDetail) },
  { path: 'companies/:id/edit', loadComponent: () => import('./pages/companies/company-form').then((m) => m.CompanyForm), ...only('COMPANY', 'ADMIN') },

  { path: 'applications', canActivate: [authGuard], loadComponent: () => import('./pages/applications/application-list').then((m) => m.ApplicationList) },
  { path: 'applications/:applicationId/edit', loadComponent: () => import('./pages/applications/application-form').then((m) => m.ApplicationForm), ...only('STUDENT') },

  { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage) },
  { path: 'users/:id', canActivate: [authGuard], loadComponent: () => import('./pages/profile/user-profile').then((m) => m.UserProfile) },

  { path: '**', redirectTo: 'offers' },
];
