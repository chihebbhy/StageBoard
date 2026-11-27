export type Role = 'STUDENT' | 'COMPANY' | 'ADMIN';
export type ApplicationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  bio?: string | null;
  company?: { id: number; name: string } | null;
}

/** Profile visible to other users (GET /api/users/:id): no email. */
export interface PublicProfile {
  id: number;
  name: string;
  role: Role;
  avatarUrl: string | null;
  coverUrl: string | null;
  bio: string | null;
  createdAt: string;
  company: { id: number; name: string; logoUrl: string | null } | null;
}

export type ProfileUpdate = Partial<Pick<User, 'name' | 'avatarUrl' | 'coverUrl' | 'bio'>>;

export const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'] as const;

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Company {
  id: number;
  name: string;
  city: string;
  description?: string | null;
  website?: string | null;
  sector?: string | null;
  size?: string | null;
  foundedYear?: number | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  ownerId: number;
  offers?: Offer[];
  _count?: { offers: number };
}

export interface Offer {
  id: number;
  title: string;
  description: string;
  location: string;
  durationMonths: number;
  stipend: number | null;
  deadline: string;
  companyId: number;
  company?: { id: number; name: string; city: string; ownerId: number; logoUrl?: string | null; coverUrl?: string | null; sector?: string | null };
  _count?: { applications: number };
}

export interface Application {
  id: number;
  coverLetter: string;
  cvUrl: string;
  status: ApplicationStatus;
  offerId: number;
  studentId: number;
  offer?: Offer;
  student?: { id: number; name: string; email: string; avatarUrl?: string | null };
  createdAt: string;
}
