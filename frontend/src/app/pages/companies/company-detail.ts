import { Component, Input, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';
import { CompanyService, OfferService } from '../../core/data.services';
import { Company, Offer } from '../../core/models';
import { OfferCard } from '../../shared/offer-card';
import { Avatar, coverStyle } from '../../shared/avatar';

@Component({
  selector: 'app-company-detail',
  imports: [RouterLink, MatButtonModule, MatIconModule, OfferCard, Avatar],
  template: `
    @if (company(); as company) {
      <article class="panel banner">
        <div class="banner-strip tall" [style.background-image]="cover(company.coverUrl)"></div>
        <div class="banner-body">
          <app-avatar [src]="company.logoUrl" [name]="company.name" size="xl" />
          <div class="banner-titles">
            <h1>{{ company.name }}</h1>
            <p>{{ company.sector || 'Entreprise' }} · {{ company.city }}</p>
          </div>
          @if (auth.canManage(company.ownerId)) {
            <span class="banner-actions">
              <a mat-stroked-button [routerLink]="['/companies', company.id, 'edit']"><mat-icon>edit</mat-icon> Modifier</a>
              <button mat-button class="danger" (click)="removeCompany(company)">Supprimer</button>
            </span>
          }
        </div>
        <div class="tags facts">
          <span class="tag"><mat-icon>place</mat-icon>{{ company.city }}</span>
          @if (company.sector) { <span class="tag"><mat-icon>category</mat-icon>{{ company.sector }}</span> }
          @if (company.size) { <span class="tag"><mat-icon>groups</mat-icon>{{ company.size }} employés</span> }
          @if (company.foundedYear) { <span class="tag"><mat-icon>history</mat-icon>Fondée en {{ company.foundedYear }}</span> }
          @if (company.website) {
            <a class="tag" [href]="company.website" target="_blank" rel="noopener"><mat-icon>language</mat-icon>{{ host(company.website) }}</a>
          }
        </div>
        @if (company.description) { <p class="about">{{ company.description }}</p> }
        @if (auth.user()?.id === company.ownerId && !company.logoUrl && !company.coverUrl) {
          <p class="hint"><mat-icon>auto_awesome</mat-icon> Ajoutez un logo, une couverture et votre secteur avec « Modifier » pour rendre la page plus attractive.</p>
        }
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
  styles: `
    .facts { padding: 0 28px 16px; }
    .facts .tag { text-decoration: none; }
    .facts mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .about { margin: 0; padding: 0 28px 24px; line-height: 1.65; color: var(--text-2); white-space: pre-line; }
    .hint { display: flex; align-items: center; gap: 8px; margin: 0 28px 24px; padding: 12px 14px; border-radius: 12px; background: var(--accent-soft); font-size: 14px; }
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
  protected readonly cover = coverStyle;
  protected readonly host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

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
