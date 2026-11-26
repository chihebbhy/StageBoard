import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OfferCard } from './offer-card';
import { Offer } from '../core/models';

describe('OfferCard', () => {
  let fixture: ComponentFixture<OfferCard>;
  const offer: Offer = {
    id: 7,
    title: 'Stage Angular',
    description: '...',
    location: 'Sfax',
    durationMonths: 4,
    stipend: 600,
    deadline: '2099-01-01T00:00:00.000Z',
    companyId: 1,
    company: { id: 1, name: 'TechCorp', city: 'Tunis', ownerId: 3 },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OfferCard], providers: [provideRouter([])] }).compileComponents();
    fixture = TestBed.createComponent(OfferCard);
    fixture.componentInstance.offer = offer;
  });

  const el = () => fixture.nativeElement as HTMLElement;

  it('renders the offer received through @Input', () => {
    fixture.detectChanges();
    expect(el().textContent).toContain('Stage Angular');
    expect(el().textContent).toContain('TechCorp · Sfax');
    expect(el().textContent).toContain('600 TND / mois');
    expect(el().querySelector('a[href="/offers/7"]')).toBeTruthy();
  });

  it('hides the management buttons by default', () => {
    fixture.detectChanges();
    expect(el().querySelector('.remove')).toBeNull();
  });

  it('emits the offer through @Output when "Supprimer" is clicked', () => {
    fixture.componentInstance.canManage = true;
    fixture.detectChanges();
    let emitted: Offer | undefined;
    fixture.componentInstance.remove.subscribe((o) => (emitted = o));

    (el().querySelector('.remove') as HTMLButtonElement).click();

    expect(emitted).toBe(offer);
  });
});
