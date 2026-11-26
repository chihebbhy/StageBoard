import { Pipe, PipeTransform } from '@angular/core';
import { ApplicationStatus } from '../core/models';

const DAY = 24 * 3600 * 1000;

/** '2026-12-01' → 'Dans 5 jours' | 'Demain' | "Aujourd'hui" | 'Expirée'. */
@Pipe({ name: 'deadline' })
export class DeadlinePipe implements PipeTransform {
  transform(value: string | Date, now: Date = new Date()): string {
    const end = new Date(value);
    if (end.getTime() < now.getTime()) return 'Expirée';
    const days = Math.floor((end.getTime() - now.getTime()) / DAY);
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return 'Demain';
    return `Dans ${days} jours`;
  }
}

/** 800 → '800 TND / mois', null → 'Non rémunéré'. */
@Pipe({ name: 'stipend' })
export class StipendPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value ? `${value.toLocaleString('fr-FR')} TND / mois` : 'Non rémunéré';
  }
}

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  PENDING: 'En attente',
  ACCEPTED: 'Acceptée',
  REJECTED: 'Refusée',
};

@Pipe({ name: 'statusLabel' })
export class StatusLabelPipe implements PipeTransform {
  transform(value: ApplicationStatus): string {
    return STATUS_LABELS[value] ?? value;
  }
}
