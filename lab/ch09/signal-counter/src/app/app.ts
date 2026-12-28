import { Component } from '@angular/core';
import { CounterLegacy } from './counter-legacy/counter-legacy';
import { CounterSignal } from './counter-signal/counter-signal';

@Component({
  selector: 'app-root',
  imports: [CounterLegacy, CounterSignal],
  templateUrl: './app.html',
})
export class App {}
