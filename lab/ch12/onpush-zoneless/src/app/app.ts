import { Component } from '@angular/core';
import { ListJitter } from './list-jitter/list-jitter';
import { ListOnpush } from './list-onpush/list-onpush';

@Component({
  selector: 'app-root',
  imports: [ListJitter, ListOnpush],
  templateUrl: './app.html',
})
export class App {}
