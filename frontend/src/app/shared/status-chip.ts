import { Component, Input } from '@angular/core';
import { ApplicationStatus } from '../core/models';
import { StatusLabelPipe } from './pipes';

@Component({
  selector: 'app-status-chip',
  imports: [StatusLabelPipe],
  template: `<span class="chip" [class]="status.toLowerCase()">{{ status | statusLabel }}</span>`,
  styles: `
    .chip { padding: 2px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; white-space: nowrap; }
    .pending { background: #fff3cd; color: #7a5b00; }
    .accepted { background: #d1f2dd; color: #1b6b3a; }
    .rejected { background: #f8d7da; color: #842029; }
  `,
})
export class StatusChip {
  @Input({ required: true }) status!: ApplicationStatus;
}
