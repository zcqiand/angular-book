import { Component } from '@angular/core';
import { NavBar } from './nav-bar/nav-bar';
import { InfoCard } from './info-card/info-card';
import { DataTable } from './data-table/data-table';
import { CdkExample } from './cdk-example/cdk-example';

@Component({
  selector: 'app-root',
  imports: [NavBar, InfoCard, DataTable, CdkExample],
  templateUrl: './app.html',
})
export class App {}
