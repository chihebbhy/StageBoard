import { Component, Input, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { OfferService } from '../../core/data.services';
import { futureDateValidator } from '../../shared/validators';

@Component({
  selector: 'app-offer-form',
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatDatepickerModule],
  template: `
    <mat-card class="form-card" appearance="outlined">
      <mat-card-header>
        <mat-card-title>{{ offerId() ? "Modifier l'offre" : 'Nouvelle offre de stage' }}</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <mat-form-field>
            <mat-label>Titre</mat-label>
            <input matInput formControlName="title" />
            @if (form.controls.title.hasError('required')) { <mat-error>Le titre est obligatoire</mat-error> }
            @if (form.controls.title.hasError('maxlength')) { <mat-error>100 caractères maximum</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Description</mat-label>
            <textarea matInput rows="6" formControlName="description"></textarea>
            @if (form.controls.description.hasError('required')) { <mat-error>La description est obligatoire</mat-error> }
            @if (form.controls.description.hasError('minlength')) { <mat-error>Au moins 20 caractères</mat-error> }
          </mat-form-field>
          <div class="row">
            <mat-form-field>
              <mat-label>Lieu</mat-label>
              <input matInput formControlName="location" />
              @if (form.controls.location.invalid) { <mat-error>Le lieu est obligatoire</mat-error> }
            </mat-form-field>
            <mat-form-field>
              <mat-label>Durée (mois)</mat-label>
              <input matInput type="number" min="1" max="12" formControlName="durationMonths" />
              @if (form.controls.durationMonths.invalid) { <mat-error>Entre 1 et 12 mois</mat-error> }
            </mat-form-field>
          </div>
          <div class="row">
            <mat-form-field>
              <mat-label>Gratification (TND / mois)</mat-label>
              <input matInput type="number" min="0" formControlName="stipend" />
              <mat-hint>Laisser vide si non rémunéré</mat-hint>
              @if (form.controls.stipend.invalid) { <mat-error>Montant positif attendu</mat-error> }
            </mat-form-field>
            <mat-form-field>
              <mat-label>Date limite de candidature</mat-label>
              <input matInput [matDatepicker]="picker" formControlName="deadline" />
              <mat-datepicker-toggle matIconSuffix [for]="picker" />
              <mat-datepicker #picker />
              @if (form.controls.deadline.hasError('required')) { <mat-error>La date limite est obligatoire</mat-error> }
              @if (form.controls.deadline.hasError('futureDate')) { <mat-error>La date doit être dans le futur</mat-error> }
            </mat-form-field>
          </div>
          <div class="actions">
            <a mat-button routerLink="/offers">Annuler</a>
            <button mat-flat-button type="submit" [disabled]="form.invalid || saving()">Enregistrer</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
})
export class OfferForm {
  private readonly offers = inject(OfferService);
  private readonly router = inject(Router);

  protected readonly offerId = signal<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(20)]],
    location: ['', Validators.required],
    durationMonths: [6, [Validators.required, Validators.min(1), Validators.max(12)]],
    stipend: [null as number | null, Validators.min(0)],
    deadline: [null as Date | null, [Validators.required, futureDateValidator()]],
  });

  /** Present only on /offers/:id/edit. */
  @Input() set id(value: string | undefined) {
    if (!value) return;
    this.offerId.set(Number(value));
    this.offers.get(Number(value)).subscribe((o) => this.form.patchValue({ ...o, deadline: new Date(o.deadline) }));
  }

  submit(): void {
    const value = this.form.getRawValue();
    // The datepicker gives 00:00; keep the offer open until the end of the chosen day.
    const deadline = value.deadline && new Date(new Date(value.deadline).setHours(23, 59, 59, 999));
    const body = { ...value, stipend: value.stipend ?? null, deadline: deadline?.toISOString() };
    const id = this.offerId();
    this.saving.set(true);
    (id ? this.offers.update(id, body) : this.offers.create(body)).subscribe({
      next: (offer) => this.router.navigate(['/offers', offer.id]),
      error: () => this.saving.set(false),
    });
  }
}
