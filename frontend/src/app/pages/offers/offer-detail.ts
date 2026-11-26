import { Component, Input, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';
import { ApplicationService, OfferService } from '../../core/data.services';
import { Offer } from '../../core/models';
import { DeadlinePipe, StipendPipe } from '../../shared/pipes';

@Component({
  selector: 'app-offer-detail',
  imports: [RouterLink, DatePipe, MatButtonModule, MatCardModule, MatIconModule, DeadlinePipe, StipendPipe],
  template: `
    @if (offer(); as offer) {
      <mat-card appearance="outlined">
        <mat-card-header>
          <mat-card-title>{{ offer.title }}</mat-card-title>
          <mat-card-subtitle>
            <a [routerLink]="['/companies', offer.companyId]">{{ offer.company?.name }}</a> · {{ offer.location }}
          </mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <ul class="facts">
            <li><mat-icon>schedule</mat-icon> Durée : {{ offer.durationMonths }} mois</li>
            <li><mat-icon>payments</mat-icon> Gratification : {{ offer.stipend | stipend }}</li>
            <li><mat-icon>event</mat-icon> Date limite : {{ offer.deadline | date: 'longDate' }} ({{ offer.deadline | deadline }})</li>
          </ul>
          <p class="description">{{ offer.description }}</p>
        </mat-card-content>
        <mat-card-actions align="end">
          <a mat-button routerLink="/offers">Retour</a>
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
        </mat-card-actions>
      </mat-card>
    } @else if (notFound()) {
      <p class="empty">Cette offre n'existe pas ou a été supprimée.</p>
    }
  `,
  styles: `
    .facts { list-style: none; padding: 0; display: grid; gap: 8px; }
    .facts li { display: flex; align-items: center; gap: 8px; }
    .description { white-space: pre-line; }
  `,
})
export class OfferDetail {
  protected readonly auth = inject(AuthService);
  private readonly offers = inject(OfferService);
  private readonly router = inject(Router);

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
