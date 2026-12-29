import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';

@Component({
  selector: 'app-signal-forms-page',
  imports: [FormField],
  template: `
    <form>
      <input [formField]="f.name" />
      @if (f.name().invalid()) {
        <p>名称不能为空</p>
      }
    </form>
  `,
})
export class SignalFormsPage {
  f = form(signal({ name: '' }), (schemaPath) => {
    required(schemaPath.name);
  });
}