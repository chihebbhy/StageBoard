import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth.service';
import { OfferService } from '../../core/data.services';
import { Offer } from '../../core/models';
import { OfferCard } from '../../shared/offer-card';

@Component({
  selector: 'app-offer-list',
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, OfferCard],
  template: `
    <section class="hero">
      <h1>Trouvez le stage qui lance votre carrière</h1>
      <p>Stages d'été et PFE proposés par des entreprises qui recrutent.</p>
      <label class="search">
        <mat-icon>search</mat-icon>
        <input #q (input)="search.set(q.value)" placeholder="Poste, ville ou entreprise…" aria-label="Rechercher une offre" />
      </label>
      <div class="stats">
        <span><strong>{{ openCount() }}</strong> offre(s) ouverte(s)</span>
        <span><strong>{{ companyCount() }}</strong> entreprise(s)</span>
      </div>
    </section>

    <div class="page-header">
      <div>
        <h1>Offres de stage</h1>
        <p>{{ filtered().length }} résultat(s){{ search() ? ' pour « ' + search() + ' »' : '' }}</p>
      </div>
      @if (auth.role() === 'COMPANY' && auth.user()?.company) {
        <a mat-flat-button routerLink="/offers/new"><mat-icon>add</mat-icon> Publier une offre</a>
      }
    </div>

    @if (offers.loading()) { <mat-progress-bar mode="indeterminate" /> }

    <div class="grid">
      @for (offer of filtered(); track offer.id) {
        <app-offer-card [offer]="offer" [canManage]="auth.canManage(offer.company?.ownerId)" (remove)="remove($event)" />
      } @empty {
        @if (!offers.loading()) {
          <div class="empty"><mat-icon>search_off</mat-icon><p>Aucune offre ne correspond à votre recherche.</p></div>
        }
      }
    </div>
  `,
  styles: `
    .hero {
      background: var(--brand-gradient);
      color: #fff;
      border-radius: 24px;
      padding: 44px 40px;
      margin-bottom: 32px;
      box-shadow: var(--shadow-md);
    }
    .hero h1 { margin: 0; font-size: clamp(26px, 4vw, 38px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.2; }
    .hero p { margin: 10px 0 24px; font-size: 16px; opacity: 0.9; }
    .search {
      display: flex; align-items: center; gap: 10px; max-width: 620px;
      background: var(--surface); color: var(--text-2); border-radius: 14px; padding: 0 16px; height: 54px;
      box-shadow: 0 10px 30px rgba(11, 30, 80, 0.25);
    }
    .search:focus-within { outline: 3px solid rgba(255, 255, 255, 0.6); }
    .search input { flex: 1; border: 0; outline: 0; font: inherit; font-size: 16px; background: transparent; color: var(--text); min-width: 0; }
    .stats { display: flex; gap: 28px; margin-top: 22px; font-size: 14px; opacity: 0.95; flex-wrap: wrap; }
    .stats strong { font-size: 20px; margin-right: 4px; }
    @media (max-width: 600px) { .hero { padding: 28px 20px; border-radius: 18px; } }
  `,
})
export class OfferList {
  protected readonly offers = inject(OfferService);
  protected readonly auth = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly search = signal('');
  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.offers
      .items()
      .filter((o) => !q || [o.title, o.location, o.company?.name].some((v) => v?.toLowerCase().includes(q)));
  });
  protected readonly openCount = computed(() => this.offers.items().filter((o) => !this.offers.isExpired(o)).length);
  protected readonly companyCount = computed(() => new Set(this.offers.items().map((o) => o.companyId)).size);

  constructor() {
    this.offers.load();
  }

  remove(offer: Offer): void {
    if (!confirm(`Supprimer l'offre « ${offer.title} » et ses candidatures ?`)) return;
    this.offers.remove(offer.id).subscribe(() => this.snackBar.open('Offre supprimée', 'OK', { duration: 3000 }));
  }
}
