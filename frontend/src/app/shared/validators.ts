import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** The date must be strictly after today (an internship deadline cannot be in the past). */
export function futureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null; // `required` handles empty values
    const date = new Date(control.value);
    if (Number.isNaN(date.getTime())) return { invalidDate: true };
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return date > today ? null : { futureDate: true };
  };
}

/** Group validator: two fields must hold the same value (password confirmation). */
export function matchFieldsValidator(field: string, confirm: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null =>
    group.get(field)?.value === group.get(confirm)?.value ? null : { mismatch: true };
}

export const URL_PATTERN = /^https?:\/\/\S+$/;
