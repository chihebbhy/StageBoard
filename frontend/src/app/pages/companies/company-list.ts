import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CompanyService } from '../../core/data.services';

@Component({
  selector: 'app-company-list',
  imports: [RouterLink, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, MatProgressBarModule],
  template: `
    <div class="page-header"><h1>Entreprises</h1></div>

    <mat-form-field class="full">
      <mat-label>Rechercher une entreprise ou une ville</mat-label>
      <mat-icon matPrefix>search</mat-icon>
      <input matInput #q (input)="search.set(q.value)" />
    </mat-form-field>

    @if (companies.loading()) { <mat-progress-bar mode="indeterminate" /> }

    <div class="grid">
      @for (company of filtered(); track company.id) {
        <mat-card appearance="outlined">
          <mat-card-header>
            <mat-icon mat-card-avatar>apartment</mat-icon>
            <mat-card-title>{{ company.name }}</mat-card-title>
            <mat-card-subtitle>{{ company.city }} · {{ company._count?.offers ?? 0 }} offre(s)</mat-card-subtitle>
          </mat-card-header>
          <mat-card-actions align="end">
            <a mat-button [routerLink]="['/companies', company.id]">Voir</a>
          </mat-card-actions>
        </mat-card>
      } @empty {
        @if (!companies.loading()) { <p class="empty">Aucune entreprise trouvée.</p> }
      }
    </div>
  `,
})
export class CompanyList {
  protected readonly companies = inject(CompanyService);
  protected readonly search = signal('');
  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.companies.items().filter((c) => !q || `${c.name} ${c.city}`.toLowerCase().includes(q));
  });

  constructor() {
    this.companies.load();
  }
}
