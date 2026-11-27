import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, ProfileUpdate, PublicProfile, Role, User } from './models';

const TOKEN_KEY = 'jobboard.token';
const USER_KEY = 'jobboard.user';

function readUser(): User | null {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null');
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly user = signal<User | null>(readUser());
  readonly isLoggedIn = computed(() => !!this.token());
  readonly role = computed(() => this.user()?.role ?? null);

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).pipe(tap((r) => this.store(r)));
  }

  register(data: { name: string; email: string; password: string; role: Role }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', data).pipe(tap((r) => this.store(r)));
  }

  /** Reloads the profile, e.g. after a company account created its company. */
  refreshUser(): void {
    this.http.get<User>('/api/auth/me').subscribe((user) => this.setUser(user));
  }

  updateProfile(data: ProfileUpdate): Observable<User> {
    return this.http.put<User>('/api/auth/me', data).pipe(tap((user) => this.setUser(user)));
  }

  profile(id: number): Observable<PublicProfile> {
    return this.http.get<PublicProfile>(`/api/users/${id}`);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.token.set(null);
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  hasRole(...roles: Role[]): boolean {
    const role = this.role();
    return !!role && roles.includes(role);
  }

  /** True for the admin or the user owning a resource. */
  canManage(ownerId: number | undefined): boolean {
    const user = this.user();
    return !!user && (user.role === 'ADMIN' || user.id === ownerId);
  }

  private store({ token, user }: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, token);
    this.token.set(token);
    this.setUser(user);
  }

  private setUser(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.user.set(user);
  }
}
