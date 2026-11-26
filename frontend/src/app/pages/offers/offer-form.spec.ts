import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideNativeDateAdapter } from '@angular/material/core';
import { OfferForm } from './offer-form';

describe('OfferForm', () => {
  it('sends the end of the chosen day as deadline', () => {
    TestBed.configureTestingModule({
      imports: [OfferForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), provideNativeDateAdapter()],
    });
    const fixture = TestBed.createComponent(OfferForm);
    fixture.detectChanges();
    const form = (fixture.componentInstance as any).form;
    const picked = new Date();
    picked.setDate(picked.getDate() + 10);
    picked.setHours(0, 0, 0, 0);
    form.setValue({ title: 'Stage', description: 'Une description assez longue.', location: 'Tunis', durationMonths: 3, stipend: null, deadline: picked });

    fixture.componentInstance.submit();

    const req = TestBed.inject(HttpTestingController).expectOne('/api/offers');
    const sent = new Date(req.request.body.deadline);
    expect(sent.getDate()).toBe(picked.getDate());
    expect(sent.getHours()).toBe(23);
    expect(sent.getMinutes()).toBe(59);
  });
});
