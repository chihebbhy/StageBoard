import { Component, Input, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';
import { CompanyService, OfferService } from '../../core/data.services';
import { Company, Offer } from '../../core/models';
import { OfferCard } from '../../shared/offer-card';

@Component({
  selector: 'app-company-detail',
  imports: [RouterLink, MatButtonModule, MatCardModule, MatIconModule, OfferCard],
  template: `
    @if (company(); as company) {
      <mat-card appearance="outlined">
        <mat-card-header>
          <mat-icon mat-card-avatar>apartment</mat-icon>
          <mat-card-title>{{ company.name }}</mat-card-title>
          <mat-card-subtitle>{{ company.city }}</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          @if (company.description) { <p>{{ company.description }}</p> }
          @if (company.website) {
            <p><a [href]="company.website" target="_blank" rel="noopener">{{ company.website }}</a></p>
          }
        </mat-card-content>
        @if (auth.canManage(company.ownerId)) {
          <mat-card-actions align="end">
            <a mat-button [routerLink]="['/companies', company.id, 'edit']">Modifier</a>
            <button mat-button class="danger" (click)="removeCompany(company)">Supprimer</button>
          </mat-card-actions>
        }
      </mat-card>

      <div class="page-header" style="margin-top: 24px">
        <h1>Offres de {{ company.name }}</h1>
        @if (auth.user()?.id === company.ownerId) {
          <a mat-flat-button routerLink="/offers/new"><mat-icon>add</mat-icon> Nouvelle offre</a>
        }
      </div>
      <div class="grid">
        @for (offer of offers(); track offer.id) {
          <app-offer-card [offer]="offer" [canManage]="auth.canManage(company.ownerId)" (remove)="removeOffer($event)" />
        } @empty {
          <p class="empty">Aucune offre publiée pour le moment.</p>
        }
      </div>
    } @else if (notFound()) {
      <p class="empty">Cette entreprise n'existe pas.</p>
    }
  `,
})
export class CompanyDetail {
  protected readonly auth = inject(AuthService);
  private readonly companies = inject(CompanyService);
  private readonly offerService = inject(OfferService);
  private readonly router = inject(Router);

  protected readonly company = signal<Company | null>(null);
  protected readonly offers = signal<Offer[]>([]);
  protected readonly notFound = signal(false);

  @Input() set id(value: string) {
    this.companies.get(Number(value)).subscribe({
      next: (company) => {
        this.company.set(company);
        this.offers.set(company.offers ?? []);
      },
      error: () => this.notFound.set(true),
    });
  }

  removeCompany(company: Company): void {
    if (!confirm(`Supprimer « ${company.name} », ses offres et leurs candidatures ?`)) return;
    this.companies.remove(company.id).subscribe(() => {
      if (this.auth.user()?.id === company.ownerId) this.auth.refreshUser();
      this.router.navigate(['/companies']);
    });
  }

  removeOffer(offer: Offer): void {
    if (!confirm(`Supprimer l'offre « ${offer.title} » ?`)) return;
    this.offerService.remove(offer.id).subscribe(() => this.offers.update((list) => list.filter((o) => o.id !== offer.id)));
  }
}
