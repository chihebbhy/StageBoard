import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth.service';
import { OfferService } from '../../core/data.services';
import { Offer } from '../../core/models';
import { OfferCard } from '../../shared/offer-card';

@Component({
  selector: 'app-offer-list',
  imports: [RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, MatProgressBarModule, OfferCard],
  template: `
    <div class="page-header">
      <h1>Offres de stage</h1>
      @if (auth.role() === 'COMPANY' && auth.user()?.company) {
        <a mat-flat-button routerLink="/offers/new"><mat-icon>add</mat-icon> Nouvelle offre</a>
      }
    </div>

    <mat-form-field class="full">
      <mat-label>Rechercher (titre, ville, entreprise)</mat-label>
      <mat-icon matPrefix>search</mat-icon>
      <input matInput #q (input)="search.set(q.value)" />
    </mat-form-field>

    @if (offers.loading()) { <mat-progress-bar mode="indeterminate" /> }

    <div class="grid">
      @for (offer of filtered(); track offer.id) {
        <app-offer-card [offer]="offer" [canManage]="auth.canManage(offer.company?.ownerId)" (remove)="remove($event)" />
      } @empty {
        @if (!offers.loading()) { <p class="empty">Aucune offre ne correspond à votre recherche.</p> }
      }
    </div>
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

  constructor() {
    this.offers.load();
  }

  remove(offer: Offer): void {
    if (!confirm(`Supprimer l'offre « ${offer.title} » et ses candidatures ?`)) return;
    this.offers.remove(offer.id).subscribe(() => this.snackBar.open('Offre supprimée', 'OK', { duration: 3000 }));
  }
}
