import { Component, Input, booleanAttribute, signal } from '@angular/core';

/** Picture (profile photo or company logo) with the name's initial as fallback when missing or broken. */
@Component({
  selector: 'app-avatar',
  template: `
    @if (url && !broken()) {
      <img [src]="url" alt="" (error)="broken.set(true)" />
    } @else {
      {{ (name || '?')[0] }}
    }
  `,
  host: {
    class: 'avatar',
    'aria-hidden': 'true',
    '[class.sm]': "size === 'sm'",
    '[class.lg]': "size === 'lg'",
    '[class.xl]': "size === 'xl'",
    '[class.round]': 'round',
  },
})
export class Avatar {
  protected url: string | null | undefined;
  protected readonly broken = signal(false);

  @Input() set src(value: string | null | undefined) {
    this.url = value;
    this.broken.set(false); // retry when the link changes (live preview in forms)
  }
  @Input() name: string | null | undefined = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Input({ transform: booleanAttribute }) round = false;
}

/** `background-image` for a cover banner; the brand gradient stays underneath if the image fails to load. */
export const coverStyle = (url: string | null | undefined) => (url ? `url("${url}"), var(--brand-gradient)` : null);
