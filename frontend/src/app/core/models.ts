export type Role = 'STUDENT' | 'COMPANY' | 'ADMIN';
export type ApplicationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  company?: { id: number; name: string } | null;
}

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
  company?: { id: number; name: string; city: string; ownerId: number };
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
  student?: { id: number; name: string; email: string };
  createdAt: string;
}
