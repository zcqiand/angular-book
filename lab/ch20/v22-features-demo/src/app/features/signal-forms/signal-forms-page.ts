import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';

@Component({
  selector: 'app-signal-forms-page',
  imports: [FormField],
  templateUrl: './signal-forms-page.html',
})
export class SignalFormsPage {
  f = form(signal({ name: '' }), (schemaPath) => {
    required(schemaPath.name);
  });
}
