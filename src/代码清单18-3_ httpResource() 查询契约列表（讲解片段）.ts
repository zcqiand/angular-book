import { httpResource } from '@angular/common/http';

export class ContractsPage {
  contracts = httpResource<Contract[]>(() => '/api/contracts', { defaultValue: [] });
}