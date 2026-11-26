import { Component, Input } from '@angular/core';
import { ApplicationStatus } from '../core/models';
import { StatusLabelPipe } from './pipes';

@Component({
  selector: 'app-status-chip',
  imports: [StatusLabelPipe],
  template: `<span class="chip" [class]="status.toLowerCase()">{{ status | statusLabel }}</span>`,
  styles: `
    .chip { padding: 2px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; white-space: nowrap; }
    .pending { background: var(--warning-bg); color: var(--warning-fg); }
    .accepted { background: var(--success-bg); color: var(--success-fg); }
    .rejected { background: var(--danger-bg); color: var(--danger-fg); }
  `,
})
export class StatusChip {
  @Input({ required: true }) status!: ApplicationStatus;
}
