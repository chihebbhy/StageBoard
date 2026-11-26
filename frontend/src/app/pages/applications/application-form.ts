import { Component, Input, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApplicationService, OfferService } from '../../core/data.services';
import { Offer } from '../../core/models';
import { URL_PATTERN } from '../../shared/validators';

/** Used for /offers/:offerId/apply (create) and /applications/:applicationId/edit (update). */
@Component({
  selector: 'app-application-form',
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <mat-card class="form-card" appearance="outlined">
      <mat-card-header>
        <mat-card-title>{{ applicationId() ? 'Modifier ma candidature' : 'Postuler' }}</mat-card-title>
        @if (offer(); as offer) {
          <mat-card-subtitle>{{ offer.title }} — {{ offer.company?.name }}</mat-card-subtitle>
        }
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <mat-form-field>
            <mat-label>Lettre de motivation</mat-label>
            <textarea matInput rows="8" formControlName="coverLetter"></textarea>
            <mat-hint align="end">{{ form.controls.coverLetter.value.length }} / 2000</mat-hint>
            @if (form.controls.coverLetter.hasError('required')) { <mat-error>La lettre est obligatoire</mat-error> }
            @if (form.controls.coverLetter.hasError('minlength')) { <mat-error>Au moins 50 caractères</mat-error> }
            @if (form.controls.coverLetter.hasError('maxlength')) { <mat-error>2000 caractères maximum</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Lien vers votre CV</mat-label>
            <input matInput formControlName="cvUrl" placeholder="https://drive.google.com/..." />
            @if (form.controls.cvUrl.hasError('required')) { <mat-error>Le lien du CV est obligatoire</mat-error> }
            @if (form.controls.cvUrl.hasError('pattern')) { <mat-error>URL invalide (http:// ou https://)</mat-error> }
          </mat-form-field>
          <div class="actions">
            <a mat-button [routerLink]="applicationId() ? '/applications' : ['/offers', offer()?.id]">Annuler</a>
            <button mat-flat-button type="submit" [disabled]="form.invalid || saving() || !offer()">
              {{ applicationId() ? 'Enregistrer' : 'Envoyer ma candidature' }}
            </button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
})
export class ApplicationForm {
  private readonly applications = inject(ApplicationService);
  private readonly offers = inject(OfferService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly offer = signal<Offer | null>(null);
  protected readonly applicationId = signal<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    coverLetter: ['', [Validators.required, Validators.minLength(50), Validators.maxLength(2000)]],
    cvUrl: ['', [Validators.required, Validators.pattern(URL_PATTERN)]],
  });

  @Input() set offerId(value: string | undefined) {
    if (value) this.offers.get(Number(value)).subscribe((o) => this.offer.set(o));
  }

  @Input('applicationId') set editId(value: string | undefined) {
    if (!value) return;
    this.applicationId.set(Number(value));
    this.applications.get(Number(value)).subscribe((a) => {
      this.offer.set(a.offer ?? null);
      this.form.patchValue(a);
    });
  }

  submit(): void {
    const id = this.applicationId();
    this.saving.set(true);
    const request = id
      ? this.applications.update(id, this.form.getRawValue())
      : this.applications.create({ ...this.form.getRawValue(), offerId: this.offer()!.id });
    request.subscribe({
      next: () => {
        this.snackBar.open(id ? 'Candidature modifiée' : 'Candidature envoyée !', 'OK', { duration: 3000 });
        this.router.navigate(['/applications']);
      },
      error: () => this.saving.set(false),
    });
  }
}
