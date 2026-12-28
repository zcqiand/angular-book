import { Component } from '@angular/core';
import { ChartPanel } from './chart-panel/chart-panel';

@Component({
  selector: 'app-root',
  imports: [ChartPanel],
  templateUrl: './app.html',
})
export class App {}
