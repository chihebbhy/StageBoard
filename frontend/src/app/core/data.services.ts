import { Injectable } from '@angular/core';
import { Application, Company, Offer } from './models';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class CompanyService extends CrudService<Company> {
  protected readonly url = '/api/companies';
}

@Injectable({ providedIn: 'root' })
export class OfferService extends CrudService<Offer> {
  protected readonly url = '/api/offers';

  isExpired(offer: Offer): boolean {
    return new Date(offer.deadline).getTime() < Date.now();
  }
}

@Injectable({ providedIn: 'root' })
export class ApplicationService extends CrudService<Application> {
  protected readonly url = '/api/applications';
}
