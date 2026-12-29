import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContractsService } from '../../../api/endpoints/contracts/contracts.service';

@Component({
  selector: 'app-contracts-page',
  templateUrl: './contracts-page.html',
})
export class ContractsPage {
  private readonly contractsService = inject(ContractsService);
  private readonly contractsResponse = toSignal(
    this.contractsService.listContracts({ offset: 0, limit: 20 }),
  );
  contracts = computed(() => this.contractsResponse()?.items ?? []);
}
