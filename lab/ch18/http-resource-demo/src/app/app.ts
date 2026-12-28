import { Component } from '@angular/core';
import { ContractsPageBuild } from './features/contracts/contracts-page.build';

@Component({
  selector: 'app-root',
  imports: [ContractsPageBuild],
  template: `
    <main>
      <h1>合同列表（第 18 章演示工程）</h1>
      <app-contracts-page-build />
    </main>
  `,
})
export class App {}
