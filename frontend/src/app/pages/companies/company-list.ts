import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CompanyService } from '../../core/data.services';
import { Avatar } from '../../shared/avatar';

@Component({
  selector: 'app-company-list',
  imports: [RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, MatProgressBarModule, Avatar],
  template: `
    <div class="page-header">
      <div>
        <h1>Entreprises</h1>
        <p>Découvrez les entreprises qui recrutent des stagiaires.</p>
      </div>
    </div>

    <mat-form-field class="full">
      <mat-label>Rechercher une entreprise, une ville ou un secteur</mat-label>
      <mat-icon matPrefix>search</mat-icon>
      <input matInput #q (input)="search.set(q.value)" />
    </mat-form-field>

    @if (companies.loading()) { <mat-progress-bar mode="indeterminate" /> }

    <div class="grid">
      @for (company of filtered(); track company.id) {
        <a class="panel hover-lift card" [routerLink]="['/companies', company.id]">
          <app-avatar [src]="company.logoUrl" [name]="company.name" size="lg" />
          <span class="info">
            <strong>{{ company.name }}</strong>
            <span class="muted"><mat-icon>place</mat-icon>{{ company.city }}@if (company.sector) { · {{ company.sector }} }</span>
          </span>
          <span class="tag">{{ company._count?.offers ?? 0 }} offre(s)</span>
        </a>
      } @empty {
        @if (!companies.loading()) {
          <div class="empty"><mat-icon>domain_disabled</mat-icon><p>Aucune entreprise trouvée.</p></div>
        }
      }
    </div>
  `,
  styles: `
    .card { display: flex; align-items: center; gap: 16px; padding: 18px 20px; color: inherit; text-decoration: none; }
    .info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
    .info strong { font-size: 16px; color: var(--text); }
    .muted { display: inline-flex; align-items: center; gap: 2px; color: var(--muted); font-size: 13.5px; }
    .muted mat-icon { font-size: 16px; width: 16px; height: 16px; }
  `,
})
export class CompanyList {
  protected readonly companies = inject(CompanyService);
  protected readonly search = signal('');
  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.companies.items().filter((c) => !q || `${c.name} ${c.city} ${c.sector ?? ''}`.toLowerCase().includes(q));
  });

  constructor() {
    this.companies.load();
  }
}
