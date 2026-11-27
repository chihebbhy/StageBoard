import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Offer } from '../core/models';
import { DeadlinePipe, StipendPipe } from './pipes';
import { Avatar } from './avatar';

const DAY = 24 * 3600 * 1000;

/** Presentational card: receives an offer, emits `remove` — it never calls the API itself. */
@Component({
  selector: 'app-offer-card',
  imports: [RouterLink, MatButtonModule, MatIconModule, DeadlinePipe, StipendPipe, Avatar],
  template: `
    <article class="panel hover-lift card">
      <div class="head">
        @if (offer.company) {
          <app-avatar [src]="offer.company.logoUrl" [name]="offer.company.name" />
        }
        <div class="titles">
          <a class="title" [routerLink]="['/offers', offer.id]">{{ offer.title }}</a>
          @if (offer.company) {
            <div class="company">{{ offer.company.name }} · {{ offer.location }}</div>
          } @else {
            <div class="company">{{ offer.location }}</div>
          }
        </div>
        @if (canManage) {
          <span class="manage">
            <a mat-icon-button [routerLink]="['/offers', offer.id, 'edit']" aria-label="Modifier l'offre"><mat-icon>edit</mat-icon></a>
            <button mat-icon-button type="button" class="remove" (click)="remove.emit(offer)" aria-label="Supprimer l'offre">
              <mat-icon>delete</mat-icon>
            </button>
          </span>
        }
      </div>

      <div class="tags">
        <span class="tag"><mat-icon>schedule</mat-icon>{{ offer.durationMonths }} mois</span>
        <span class="tag" [class.success]="offer.stipend"><mat-icon>payments</mat-icon>{{ offer.stipend | stipend }}</span>
        <span class="tag" [class]="deadlineTone()"><mat-icon>event</mat-icon>{{ offer.deadline | deadline }}</span>
      </div>

      <p class="excerpt">{{ offer.description }}</p>

      <div class="foot">
        @if (offer._count) {
          <span class="count"><mat-icon>group</mat-icon>{{ offer._count.applications }} candidature(s)</span>
        }
        <span class="spacer"></span>
        <a mat-flat-button [routerLink]="['/offers', offer.id]">Voir l'offre</a>
      </div>
    </article>
  `,
  styles: `
    .card { height: 100%; box-sizing: border-box; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
    .head { display: flex; gap: 14px; align-items: flex-start; }
    .titles { min-width: 0; flex: 1; }
    .manage { display: flex; margin: -8px -10px 0 0; color: var(--muted); }
    .foot a { white-space: nowrap; }
    .title { display: block; color: var(--text); font-size: 17px; font-weight: 600; line-height: 1.35; text-decoration: none; }
    .title:hover { color: var(--mat-sys-primary); }
    .company { color: var(--muted); font-size: 13.5px; margin-top: 2px; }
    .excerpt {
      margin: 0; flex: 1; color: var(--text-3); font-size: 14px; line-height: 1.5;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .foot { display: flex; align-items: center; gap: 4px; border-top: 1px solid var(--border); padding-top: 12px; }
    .count { white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; color: var(--muted); font-size: 13px; }
    .count mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .spacer { flex: 1; }
    .remove { color: var(--mat-sys-error); }
  `,
})
export class OfferCard {
  @Input({ required: true }) offer!: Offer;
  @Input() canManage = false;
  @Output() remove = new EventEmitter<Offer>();

  /** Tag colour: grey once expired, orange in the last week. */
  deadlineTone(): string {
    const left = new Date(this.offer.deadline).getTime() - Date.now();
    return left < 0 ? 'tag muted' : left < 7 * DAY ? 'tag warning' : 'tag';
  }
}
