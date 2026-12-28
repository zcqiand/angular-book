import { Component } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Contract } from './contract.model';

@Component({
  selector: 'app-contracts-page',
  imports: [],
  templateUrl: './contracts-page.html',
})
export class ContractsPage {
  contracts = httpResource<Contract[]>(() => '/api/contracts', { defaultValue: [] });
}
