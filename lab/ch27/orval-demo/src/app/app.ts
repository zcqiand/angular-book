import { Component } from '@angular/core';
import { ContractsPage } from './features/contracts/contracts-page';

@Component({
  selector: 'app-root',
  imports: [ContractsPage],
  template: '<app-contracts-page />',
})
export class App {}
