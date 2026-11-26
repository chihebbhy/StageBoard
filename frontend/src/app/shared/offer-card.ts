import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Offer } from '../core/models';
import { DeadlinePipe, StipendPipe } from './pipes';

/** Presentational card: receives an offer, emits `remove` — it never calls the API itself. */
@Component({
  selector: 'app-offer-card',
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule, DeadlinePipe, StipendPipe],
  template: `
    <mat-card appearance="outlined" class="card">
      <mat-card-header>
        <mat-card-title>{{ offer.title }}</mat-card-title>
        @if (offer.company) {
          <mat-card-subtitle>{{ offer.company.name }} · {{ offer.location }}</mat-card-subtitle>
        }
      </mat-card-header>
      <mat-card-content>
        <p class="meta">
          <span><mat-icon inline>schedule</mat-icon> {{ offer.durationMonths }} mois</span>
          <span><mat-icon inline>payments</mat-icon> {{ offer.stipend | stipend }}</span>
          <span class="deadline"><mat-icon inline>event</mat-icon> {{ offer.deadline | deadline }}</span>
        </p>
      </mat-card-content>
      <mat-card-actions align="end">
        @if (canManage) {
          <a mat-button [routerLink]="['/offers', offer.id, 'edit']">Modifier</a>
          <button mat-button type="button" class="remove" (click)="remove.emit(offer)">Supprimer</button>
        }
        <a mat-flat-button [routerLink]="['/offers', offer.id]">Voir</a>
      </mat-card-actions>
    </mat-card>
  `,
  styles: `
    .card { height: 100%; display: flex; flex-direction: column; }
    mat-card-content { flex: 1; }
    .meta { display: flex; flex-wrap: wrap; gap: 12px; color: var(--mat-sys-on-surface-variant); margin: 12px 0 0; }
  `,
})
export class OfferCard {
  @Input({ required: true }) offer!: Offer;
  @Input() canManage = false;
  @Output() remove = new EventEmitter<Offer>();
}
