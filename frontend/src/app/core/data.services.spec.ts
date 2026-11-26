import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { OfferService } from './data.services';
import { Offer } from './models';

const offer = (id: number, deadline = '2099-01-01T00:00:00.000Z'): Offer => ({
  id,
  title: `Offre ${id}`,
  description: 'Description',
  location: 'Tunis',
  durationMonths: 6,
  stipend: null,
  deadline,
  companyId: 1,
});

describe('OfferService', () => {
  let service: OfferService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(OfferService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('load() fills the items signal and toggles loading', () => {
    service.load();
    expect(service.loading()).toBeTrue();

    http.expectOne('/api/offers').flush([offer(1), offer(2)]);

    expect(service.items().map((o) => o.id)).toEqual([1, 2]);
    expect(service.loading()).toBeFalse();
  });

  it('create() POSTs and prepends the new offer to the list', () => {
    service.items.set([offer(1)]);
    service.create({ title: 'Nouvelle' }).subscribe();

    const req = http.expectOne('/api/offers');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'Nouvelle' });
    req.flush(offer(2));

    expect(service.items().map((o) => o.id)).toEqual([2, 1]);
  });

  it('update() PUTs and replaces the offer in the list', () => {
    service.items.set([offer(1), offer(2)]);
    service.update(2, { title: 'Modifiée' }).subscribe();

    const req = http.expectOne('/api/offers/2');
    expect(req.request.method).toBe('PUT');
    req.flush({ ...offer(2), title: 'Modifiée' });

    expect(service.items()[1].title).toBe('Modifiée');
  });

  it('remove() DELETEs and removes the offer from the list', () => {
    service.items.set([offer(1), offer(2)]);
    service.remove(1).subscribe();

    const req = http.expectOne('/api/offers/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.items().map((o) => o.id)).toEqual([2]);
  });

  it('keeps the list unchanged when the API fails', () => {
    service.items.set([offer(1)]);
    service.remove(1).subscribe({ error: () => {} });
    http.expectOne('/api/offers/1').flush({ message: 'Accès refusé' }, { status: 403, statusText: 'Forbidden' });
    expect(service.items().length).toBe(1);
  });

  it('isExpired() compares the deadline with now', () => {
    expect(service.isExpired(offer(1, '2000-01-01T00:00:00.000Z'))).toBeTrue();
    expect(service.isExpired(offer(1))).toBeFalse();
  });
});
