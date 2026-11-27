import { Component, Input, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth.service';
import { CompanyService } from '../../core/data.services';
import { COMPANY_SIZES } from '../../core/models';
import { URL_PATTERN } from '../../shared/validators';
import { Avatar, coverStyle } from '../../shared/avatar';

const THIS_YEAR = new Date().getFullYear();
export const SECTORS = ['Logiciel', 'Data & IA', 'Cloud & DevOps', 'Fintech', 'Énergie & environnement', 'Santé', 'Télécoms', 'Conseil', 'E-commerce', 'Industrie'];

@Component({
  selector: 'app-company-form',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, Avatar],
  template: `
    <section class="panel form-card wide">
        <h1>{{ companyId() ? "Modifier l'entreprise" : 'Créer le profil de mon entreprise' }}</h1>
        <p class="subtitle">Ces informations sont visibles par tous les étudiants.</p>

        <div class="panel banner preview" aria-label="Aperçu">
          <div class="banner-strip" [style.background-image]="cover(v().coverUrl)"></div>
          <div class="banner-body">
            <app-avatar [src]="v().logoUrl" [name]="v().name" size="lg" />
            <div class="banner-titles">
              <h2>{{ v().name || 'Nom de l\\'entreprise' }}</h2>
              <p>{{ v().sector || 'Secteur' }} · {{ v().city || 'Ville' }}</p>
            </div>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <h3>Identité</h3>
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
          <div class="row">
            <mat-form-field>
              <mat-label>Secteur</mat-label>
              <input matInput formControlName="sector" [attr.list]="'sectors'" />
              <datalist id="sectors">@for (s of sectors; track s) { <option [value]="s"></option> }</datalist>
            </mat-form-field>
            <mat-form-field>
              <mat-label>Taille</mat-label>
              <mat-select formControlName="size">
                <mat-option value="">Non précisée</mat-option>
                @for (s of sizes; track s) { <mat-option [value]="s">{{ s }} employés</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field>
              <mat-label>Année de création</mat-label>
              <input matInput type="number" formControlName="foundedYear" [max]="thisYear" min="1800" />
              @if (form.controls.foundedYear.invalid) { <mat-error>Entre 1800 et {{ thisYear }}</mat-error> }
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
            <mat-hint align="end">{{ v().description.length }} / 500</mat-hint>
            @if (form.controls.description.invalid) { <mat-error>500 caractères maximum</mat-error> }
          </mat-form-field>

          <h3>Images</h3>
          <mat-form-field>
            <mat-label>Lien du logo</mat-label>
            <input matInput formControlName="logoUrl" placeholder="https://.../logo.png" />
            <mat-hint>Image carrée de préférence</mat-hint>
            @if (form.controls.logoUrl.invalid) { <mat-error>URL invalide (http:// ou https://)</mat-error> }
          </mat-form-field>
          <mat-form-field>
            <mat-label>Lien de l'image de couverture</mat-label>
            <input matInput formControlName="coverUrl" placeholder="https://.../banniere.jpg" />
            <mat-hint>Format large, par exemple 1200 × 400</mat-hint>
            @if (form.controls.coverUrl.invalid) { <mat-error>URL invalide (http:// ou https://)</mat-error> }
          </mat-form-field>

          <div class="actions">
            <a mat-button [routerLink]="companyId() ? ['/companies', companyId()] : '/companies'">Annuler</a>
            <button mat-flat-button type="submit" [disabled]="form.invalid || saving()">Enregistrer</button>
          </div>
        </form>
    </section>
  `,
  styles: `
    .wide { max-width: 820px; }
    .preview { margin-bottom: 24px; box-shadow: none; }
    .preview h2 { margin: 0; font-size: 20px; font-weight: 700; }
    h3 { margin: 12px 0 8px; font-size: 15px; font-weight: 600; color: var(--text-2); }
  `,
})
export class CompanyForm {
  private readonly companies = inject(CompanyService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly sizes = COMPANY_SIZES;
  protected readonly sectors = SECTORS;
  protected readonly thisYear = THIS_YEAR;
  protected readonly cover = coverStyle;
  protected readonly companyId = signal<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    city: ['', Validators.required],
    sector: [''],
    size: [''],
    foundedYear: [null as number | null, [Validators.min(1800), Validators.max(THIS_YEAR)]],
    website: ['', Validators.pattern(URL_PATTERN)],
    description: ['', Validators.maxLength(500)],
    logoUrl: ['', Validators.pattern(URL_PATTERN)],
    coverUrl: ['', Validators.pattern(URL_PATTERN)],
  });
  /** Live values for the preview banner. */
  protected readonly v = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() }) as () => ReturnType<typeof this.form.getRawValue>;

  @Input() set id(value: string | undefined) {
    if (!value) return;
    this.companyId.set(Number(value));
    this.companies.get(Number(value)).subscribe((c) => {
      const { name, city, sector, size, foundedYear, website, description, logoUrl, coverUrl } = c;
      this.form.setValue({
        name, city, foundedYear: foundedYear ?? null,
        sector: sector ?? '', size: size ?? '', website: website ?? '', description: description ?? '', logoUrl: logoUrl ?? '', coverUrl: coverUrl ?? '',
      });
    });
  }

  submit(): void {
    const id = this.companyId();
    const data = this.form.getRawValue();
    this.saving.set(true);
    (id ? this.companies.update(id, data) : this.companies.create(data)).subscribe({
      next: (company) => {
        this.auth.refreshUser(); // the navbar shows "Mon entreprise" once the profile exists
        this.router.navigate(['/companies', company.id]);
      },
      error: () => this.saving.set(false),
    });
  }
}
