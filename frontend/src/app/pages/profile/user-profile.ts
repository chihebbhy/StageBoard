import { Component, Input, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Location } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';
import { PublicProfile } from '../../core/models';
import { Avatar, coverStyle } from '../../shared/avatar';
import { ROLE_LABELS } from './profile';

/** Profile of another user (e.g. a company looking at a candidate). */
@Component({
  selector: 'app-user-profile',
  imports: [DatePipe, RouterLink, MatButtonModule, MatIconModule, Avatar],
  template: `
    <button mat-button class="back" (click)="location.back()"><mat-icon>arrow_back</mat-icon> Retour</button>
    @if (profile(); as p) {
      <section class="panel banner">
        <div class="banner-strip tall" [style.background-image]="cover(p.coverUrl)"></div>
        <div class="banner-body">
          <app-avatar [src]="p.avatarUrl" [name]="p.name" size="xl" round />
          <div class="banner-titles">
            <h1>{{ p.name }}</h1>
            <p>{{ roleLabels[p.role] }} · membre depuis {{ p.createdAt | date: 'MMMM yyyy' }}</p>
          </div>
          <div class="banner-actions">
            @if (p.id === auth.user()?.id) {
              <a mat-stroked-button routerLink="/profile"><mat-icon>edit</mat-icon> Modifier</a>
            }
          </div>
        </div>
        <div class="about">
          @if (p.bio) { <p>{{ p.bio }}</p> } @else { <p class="muted">Pas encore de bio.</p> }
          @if (p.company; as company) {
            <a class="company" [routerLink]="['/companies', company.id]">
              <app-avatar [src]="company.logoUrl" [name]="company.name" size="sm" />
              <span>{{ company.name }}</span>
              <mat-icon>chevron_right</mat-icon>
            </a>
          }
        </div>
      </section>
    } @else if (missing()) {
      <p class="panel empty">Ce profil n'existe pas.</p>
    }
  `,
  styles: `
    .about { padding: 0 28px 24px; }
    .about p { margin: 0 0 16px; color: var(--text-2); white-space: pre-line; }
    .muted { color: var(--muted) !important; }
    .company {
      display: inline-flex; align-items: center; gap: 10px; padding: 8px 10px 8px 8px;
      border: 1px solid var(--border); border-radius: 12px; color: inherit; text-decoration: none; font-weight: 600;
    }
    .company:hover { background: var(--hover); }
    .empty { padding: 32px; text-align: center; color: var(--muted); }
  `,
})
export class UserProfile {
  protected readonly auth = inject(AuthService);
  protected readonly location = inject(Location);
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly cover = coverStyle;
  protected readonly profile = signal<PublicProfile | null>(null);
  protected readonly missing = signal(false);

  @Input() set id(value: string) {
    this.profile.set(null);
    this.auth.profile(Number(value)).subscribe({ next: (p) => this.profile.set(p), error: () => this.missing.set(true) });
  }
}
