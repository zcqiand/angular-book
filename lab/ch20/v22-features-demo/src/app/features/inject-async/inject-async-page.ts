import { Component, inject, signal } from '@angular/core';
import { ReportService } from './report.service';

@Component({
  selector: 'app-inject-async-page',
  imports: [],
  templateUrl: './inject-async-page.html',
})
export class InjectAsyncPage {
  private readonly report = inject(ReportService);
  readonly output = signal('');

  async generate(): Promise<void> {
    this.output.set(await this.report.generate());
  }
}
