import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../../core/auth.service';
import { ApplicationService } from '../../core/data.services';
import { Application, ApplicationStatus } from '../../core/models';
import { StatusChip } from '../../shared/status-chip';
import { Avatar } from '../../shared/avatar';

@Component({
  selector: 'app-application-list',
  imports: [
    DatePipe, RouterLink, MatTableModule, MatButtonModule, MatButtonToggleModule,
    MatIconModule, MatTooltipModule, MatProgressBarModule, StatusChip, Avatar,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>{{ auth.role() === 'STUDENT' ? 'Mes candidatures' : 'Candidatures reçues' }}</h1>
        <p>{{ auth.role() === 'STUDENT' ? "Suivez l'avancement de vos candidatures." : 'Acceptez ou refusez les candidatures à vos offres.' }}</p>
      </div>
      <mat-button-toggle-group [value]="filter()" (change)="filter.set($event.value)" aria-label="Filtrer par statut">
        <mat-button-toggle value="ALL">Toutes ({{ applications.items().length }})</mat-button-toggle>
        <mat-button-toggle value="PENDING">En attente</mat-button-toggle>
        <mat-button-toggle value="ACCEPTED">Acceptées</mat-button-toggle>
        <mat-button-toggle value="REJECTED">Refusées</mat-button-toggle>
      </mat-button-toggle-group>
    </div>

    @if (applications.loading()) { <mat-progress-bar mode="indeterminate" /> }

    <div class="panel table-wrap">
      <table mat-table [dataSource]="filtered()">
        <ng-container matColumnDef="offer">
          <th mat-header-cell *matHeaderCellDef>Offre</th>
          <td mat-cell *matCellDef="let a">
            <a [routerLink]="['/offers', a.offerId]">{{ a.offer?.title }}</a>
            <div class="sub">{{ a.offer?.company?.name }}</div>
          </td>
        </ng-container>
        <ng-container matColumnDef="student">
          <th mat-header-cell *matHeaderCellDef>Candidat</th>
          <td mat-cell *matCellDef="let a">
            <a class="person" [routerLink]="['/users', a.studentId]">
              <app-avatar [src]="a.student?.avatarUrl" [name]="a.student?.name" size="sm" round />
              <span>{{ a.student?.name }}<div class="sub">{{ a.student?.email }}</div></span>
            </a>
          </td>
        </ng-container>
        <ng-container matColumnDef="documents">
          <th mat-header-cell *matHeaderCellDef>Dossier</th>
          <td mat-cell *matCellDef="let a">
            <a mat-icon-button [href]="a.cvUrl" target="_blank" rel="noopener" matTooltip="Ouvrir le CV" aria-label="Ouvrir le CV"><mat-icon>description</mat-icon></a>
            <button mat-icon-button [matTooltip]="a.coverLetter" aria-label="Lettre de motivation"><mat-icon>mail</mat-icon></button>
          </td>
        </ng-container>
        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef>Date</th>
          <td mat-cell *matCellDef="let a">{{ a.createdAt | date: 'shortDate' }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Statut</th>
          <td mat-cell *matCellDef="let a"><app-status-chip [status]="a.status" /></td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let a" class="row-actions">
            @switch (auth.role()) {
              @case ('STUDENT') {
                @if (a.status === 'PENDING') {
                  <a mat-icon-button [routerLink]="['/applications', a.id, 'edit']" matTooltip="Modifier" aria-label="Modifier"><mat-icon>edit</mat-icon></a>
                }
                <button mat-icon-button (click)="remove(a)" matTooltip="Retirer" aria-label="Retirer"><mat-icon>delete</mat-icon></button>
              }
              @case ('COMPANY') {
                @if (a.status === 'PENDING') {
                  <button mat-flat-button (click)="setStatus(a, 'ACCEPTED')">Accepter</button>
                  <button mat-stroked-button class="danger" (click)="setStatus(a, 'REJECTED')">Refuser</button>
                } @else {
                  <span class="decided">Décision envoyée</span>
                }
              }
              @case ('ADMIN') {
                <button mat-icon-button (click)="remove(a)" matTooltip="Supprimer" aria-label="Supprimer"><mat-icon>delete</mat-icon></button>
              }
            }
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns()"></tr>
        <tr mat-row *matRowDef="let row; columns: columns()"></tr>
      </table>
    </div>
    @if (!applications.loading() && filtered().length === 0) {
      <div class="empty"><mat-icon>inbox</mat-icon><p>Aucune candidature.</p></div>
    }
  `,
  styles: `
    .table-wrap { overflow-x: auto; padding: 0; }
    .person { display: flex; align-items: center; gap: 10px; color: inherit; text-decoration: none; }
    .person:hover span { text-decoration: underline; }
    table { background: transparent; }
    .sub { margin-top: 2px; font-size: 12px; color: var(--mat-sys-on-surface-variant); }
    .row-actions, .mat-column-documents, .mat-column-date { white-space: nowrap; }
    .row-actions { text-align: right; }
    .mat-column-offer { min-width: 220px; }
    .row-actions button + button { margin-left: 8px; }
    .decided { color: var(--muted); font-size: 13px; }
    mat-button-toggle-group { max-width: 100%; overflow-x: auto; }
  `,
})
export class ApplicationList {
  protected readonly auth = inject(AuthService);
  protected readonly applications = inject(ApplicationService);

  protected readonly filter = signal<ApplicationStatus | 'ALL'>('ALL');
  protected readonly filtered = computed(() => {
    const f = this.filter();
    return this.applications.items().filter((a) => f === 'ALL' || a.status === f);
  });
  protected readonly columns = computed(() =>
    this.auth.role() === 'STUDENT'
      ? ['offer', 'documents', 'date', 'status', 'actions']
      : ['offer', 'student', 'documents', 'date', 'status', 'actions'],
  );

  constructor() {
    this.applications.load();
  }

  setStatus(application: Application, status: ApplicationStatus): void {
    const verb = status === 'ACCEPTED' ? 'Accepter' : 'Refuser';
    if (!confirm(`${verb} la candidature de ${application.student?.name} ? Cette décision est définitive.`)) return;
    this.applications.update(application.id, { status }).subscribe();
  }

  remove(application: Application): void {
    if (!confirm('Retirer cette candidature ?')) return;
    this.applications.remove(application.id).subscribe();
  }
}
