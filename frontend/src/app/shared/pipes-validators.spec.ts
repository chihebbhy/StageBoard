import { FormControl, FormGroup } from '@angular/forms';
import { DeadlinePipe, StipendPipe } from './pipes';
import { futureDateValidator, matchFieldsValidator } from './validators';

describe('DeadlinePipe', () => {
  const pipe = new DeadlinePipe();
  const now = new Date('2026-06-01T10:00:00');

  it('formats the remaining time', () => {
    expect(pipe.transform('2026-05-31T10:00:00', now)).toBe('Expirée');
    expect(pipe.transform('2026-06-01T18:00:00', now)).toBe("Aujourd'hui");
    expect(pipe.transform('2026-06-02T12:00:00', now)).toBe('Demain');
    expect(pipe.transform('2026-06-11T12:00:00', now)).toBe('Dans 10 jours');
  });
});

describe('StipendPipe', () => {
  it('shows the amount or "Non rémunéré"', () => {
    const pipe = new StipendPipe();
    expect(pipe.transform(null)).toBe('Non rémunéré');
    expect(pipe.transform(0)).toBe('Non rémunéré');
    expect(pipe.transform(800)).toBe('800 TND / mois');
  });
});

describe('futureDateValidator', () => {
  const validate = (value: unknown) => futureDateValidator()(new FormControl(value));

  it('accepts empty values (left to Validators.required) and future dates', () => {
    expect(validate(null)).toBeNull();
    expect(validate(new Date(Date.now() + 3 * 24 * 3600 * 1000))).toBeNull();
  });

  it('rejects today, past and invalid dates', () => {
    expect(validate(new Date())).toEqual({ futureDate: true });
    expect(validate(new Date('2020-01-01'))).toEqual({ futureDate: true });
    expect(validate('pas une date')).toEqual({ invalidDate: true });
  });
});

describe('matchFieldsValidator', () => {
  it('flags the group when the two fields differ', () => {
    const group = new FormGroup(
      { password: new FormControl('secret1'), confirm: new FormControl('secret2') },
      { validators: matchFieldsValidator('password', 'confirm') },
    );
    expect(group.hasError('mismatch')).toBeTrue();
    group.controls.confirm.setValue('secret1');
    expect(group.hasError('mismatch')).toBeFalse();
  });
});
