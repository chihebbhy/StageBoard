import { Component, Input, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth.service';
import { CompanyService } from '../../core/data.services';
import { URL_PATTERN } from '../../shared/validators';

@Component({
  selector: 'app-company-form',
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <mat-card class="form-card" appearance="outlined">
      <mat-card-header>
        <mat-card-title>{{ companyId() ? "Modifier l'entreprise" : 'Créer le profil de mon entreprise' }}</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <div class="row">
            <mat-form-field>
              <mat-label>Nom</mat-label>
              <input matInput formControlName="name" />
              @if (form.controls.name.invalid) { <mat-error>Le nom est obligatoire</mat-error> }
            </mat-form-field>
            <mat-form-field>
              <mat-label>Ville</mat-label>
              <input matInput formControlName="city" />
              @if (form.controls.city.invalid) { <mat-error>La ville est obligatoire</mat-error> }
            </mat-form-field>
          </div>
          <mat-form-field>
            <mat-label>Site web</mat-label>
            <input matInput formControlName="website" placeholder="https://..." />
            @if (form.controls.website.invalid) { <mat-error>URL invalide (http:// ou https://)</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Description</mat-label>
            <textarea matInput rows="4" formControlName="description"></textarea>
            @if (form.controls.description.invalid) { <mat-error>500 caractères maximum</mat-error> }
          </mat-form-field>
          <div class="actions">
            <a mat-button routerLink="/companies">Annuler</a>
            <button mat-flat-button type="submit" [disabled]="form.invalid || saving()">Enregistrer</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
})
export class CompanyForm {
  private readonly companies = inject(CompanyService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly companyId = signal<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    city: ['', Validators.required],
    website: ['', Validators.pattern(URL_PATTERN)],
    description: ['', Validators.maxLength(500)],
  });

  @Input() set id(value: string | undefined) {
    if (!value) return;
    this.companyId.set(Number(value));
    this.companies.get(Number(value)).subscribe((c) =>
      this.form.patchValue({ ...c, website: c.website ?? '', description: c.description ?? '' }),
    );
  }

  submit(): void {
    const id = this.companyId();
    this.saving.set(true);
    (id ? this.companies.update(id, this.form.getRawValue()) : this.companies.create(this.form.getRawValue())).subscribe({
      next: (company) => {
        this.auth.refreshUser(); // the navbar shows "Mon entreprise" once the profile exists
        this.router.navigate(['/companies', company.id]);
      },
      error: () => this.saving.set(false),
    });
  }
}
