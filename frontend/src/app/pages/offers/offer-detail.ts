import { Component, Input, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';
import { ApplicationService, OfferService } from '../../core/data.services';
import { Offer } from '../../core/models';
import { DeadlinePipe, StipendPipe } from '../../shared/pipes';
import { Avatar, coverStyle } from '../../shared/avatar';

@Component({
  selector: 'app-offer-detail',
  imports: [RouterLink, DatePipe, MatButtonModule, MatIconModule, DeadlinePipe, StipendPipe, Avatar],
  template: `
    @if (offer(); as offer) {
      <a mat-button routerLink="/offers" class="back"><mat-icon>arrow_back</mat-icon> Toutes les offres</a>
      <article class="panel banner">
        <div class="banner-strip" [style.background-image]="cover(offer.company?.coverUrl)"></div>
        <div class="banner-body">
          <app-avatar [src]="offer.company?.logoUrl" [name]="offer.company?.name" size="lg" />
          <div class="banner-titles">
            <h1>{{ offer.title }}</h1>
            <p><a [routerLink]="['/companies', offer.companyId]">{{ offer.company?.name }}</a> · {{ offer.location }}</p>
          </div>
        </div>
        <div class="facts">
          <div><mat-icon>schedule</mat-icon><span>Durée</span><strong>{{ offer.durationMonths }} mois</strong></div>
          <div><mat-icon>payments</mat-icon><span>Gratification</span><strong>{{ offer.stipend | stipend }}</strong></div>
          <div>
            <mat-icon>event</mat-icon><span>Date limite</span>
            <strong>{{ offer.deadline | date: 'longDate' }}</strong><small>{{ offer.deadline | deadline }}</small>
          </div>
        </div>
        <h2>Description de la mission</h2>
        <p class="description">{{ offer.description }}</p>
        <div class="actions">
          @if (auth.canManage(offer.company?.ownerId)) {
            <a mat-button [routerLink]="['/offers', offer.id, 'edit']">Modifier</a>
            <button mat-button class="danger" (click)="remove(offer)">Supprimer</button>
          }
          @if (expired()) {
            <button mat-flat-button disabled>Candidatures closes</button>
          } @else if (alreadyApplied()) {
            <a mat-stroked-button routerLink="/applications">Déjà postulé · voir ma candidature</a>
          } @else if (auth.role() === 'STUDENT') {
            <a mat-flat-button [routerLink]="['/offers', offer.id, 'apply']">Postuler</a>
          } @else if (!auth.isLoggedIn()) {
            <a mat-flat-button routerLink="/login" [queryParams]="{ returnUrl: '/offers/' + offer.id }">Se connecter pour postuler</a>
          }
        </div>
      </article>
    } @else if (notFound()) {
      <div class="empty"><mat-icon>search_off</mat-icon><p>Cette offre n'existe pas ou a été supprimée.</p></div>
    }
  `,
  styles: `
    .facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin: 0 28px 8px; }
    .facts div {
      display: grid; grid-template-columns: auto 1fr; column-gap: 10px; align-items: center;
      background: var(--surface-2); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px;
    }
    .facts mat-icon { grid-row: span 3; color: var(--mat-sys-primary); }
    .facts span { color: var(--muted); font-size: 12.5px; }
    .facts small { color: var(--muted); }
    h2 { margin: 24px 28px 8px; font-size: 17px; }
    .description { margin: 0 28px; white-space: pre-line; line-height: 1.65; color: var(--text-2); }
    .actions { padding: 20px 28px 24px; }
  `,
})
export class OfferDetail {
  protected readonly auth = inject(AuthService);
  private readonly offers = inject(OfferService);
  private readonly router = inject(Router);

  protected readonly cover = coverStyle;
  protected readonly offer = signal<Offer | null>(null);
  protected readonly notFound = signal(false);
  protected readonly expired = computed(() => {
    const offer = this.offer();
    return !!offer && this.offers.isExpired(offer);
  });
  private readonly applications = inject(ApplicationService);
  protected readonly alreadyApplied = computed(
    () => this.auth.role() === 'STUDENT' && this.applications.items().some((a) => a.offerId === this.offer()?.id),
  );

  constructor() {
    if (this.auth.role() === 'STUDENT') this.applications.load();
  }

  /** Bound from the `:id` route parameter. */
  @Input() set id(value: string) {
    this.offers.get(Number(value)).subscribe({
      next: (offer) => this.offer.set(offer),
      error: () => this.notFound.set(true),
    });
  }

  remove(offer: Offer): void {
    if (!confirm(`Supprimer l'offre « ${offer.title} » ?`)) return;
    this.offers.remove(offer.id).subscribe(() => this.router.navigate(['/offers']));
  }
}
