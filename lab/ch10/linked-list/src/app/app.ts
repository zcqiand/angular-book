import { Component } from '@angular/core';
import { ItemList } from './item-list/item-list';

@Component({
  selector: 'app-root',
  imports: [ItemList],
  templateUrl: './app.html',
})
export class App {}
