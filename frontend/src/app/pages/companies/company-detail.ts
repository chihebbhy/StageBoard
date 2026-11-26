import { Component, Input, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';
import { CompanyService, OfferService } from '../../core/data.services';
import { Company, Offer } from '../../core/models';
import { OfferCard } from '../../shared/offer-card';

@Component({
  selector: 'app-company-detail',
  imports: [RouterLink, MatButtonModule, MatIconModule, OfferCard],
  template: `
    @if (company(); as company) {
      <article class="panel banner">
        <div class="banner-strip"></div>
        <div class="banner-body">
          <span class="avatar lg" aria-hidden="true">{{ company.name[0] }}</span>
          <div class="banner-titles">
            <h1>{{ company.name }}</h1>
            <p>
              {{ company.city }}
              @if (company.website) {
                · <a [href]="company.website" target="_blank" rel="noopener">{{ company.website }}</a>
              }
            </p>
          </div>
          @if (auth.canManage(company.ownerId)) {
            <span class="banner-actions">
              <a mat-stroked-button [routerLink]="['/companies', company.id, 'edit']"><mat-icon>edit</mat-icon> Modifier</a>
              <button mat-button class="danger" (click)="removeCompany(company)">Supprimer</button>
            </span>
          }
        </div>
        @if (company.description) { <p class="about">{{ company.description }}</p> }
      </article>

      <div class="page-header" style="margin-top: 32px">
        <div>
          <h1>Offres de {{ company.name }}</h1>
          <p>{{ offers().length }} offre(s) publiée(s)</p>
        </div>
        @if (auth.user()?.id === company.ownerId) {
          <a mat-flat-button routerLink="/offers/new"><mat-icon>add</mat-icon> Nouvelle offre</a>
        }
      </div>
      <div class="grid">
        @for (offer of offers(); track offer.id) {
          <app-offer-card [offer]="offer" [canManage]="auth.canManage(company.ownerId)" (remove)="removeOffer($event)" />
        } @empty {
          <div class="empty"><mat-icon>work_off</mat-icon><p>Aucune offre publiée pour le moment.</p></div>
        }
      </div>
    } @else if (notFound()) {
      <div class="empty"><mat-icon>domain_disabled</mat-icon><p>Cette entreprise n'existe pas.</p></div>
    }
  `,
  styles: `.about { margin: 0; padding: 0 28px 24px; line-height: 1.65; color: var(--text-2); white-space: pre-line; }`,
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
