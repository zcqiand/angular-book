import { Component } from '@angular/core';
import { FilterForm } from './filter-form/filter-form';

@Component({
  selector: 'app-root',
  imports: [FilterForm],
  templateUrl: './app.html',
})
export class App {}
