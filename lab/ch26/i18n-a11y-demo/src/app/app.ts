import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { A11yModule } from '@angular/cdk/a11y';

@Component({
  selector: 'app-root',
  imports: [DatePipe, A11yModule],
  templateUrl: './app.html',
})
export class App {
  readonly projectCount = signal(2);
  readonly syncState = signal<'done' | 'running'>('done');
  readonly syncedAt = signal(new Date(2026, 11, 29, 10, 30, 0));
  readonly sampleId = signal('');
  readonly sampleIdError = signal(false);
  readonly syncTip = signal(false);

  private readonly helpDialog = viewChild.required<ElementRef<HTMLDialogElement>>('helpDialog');

  openHelp(): void {
    this.helpDialog().nativeElement.showModal();
  }

  closeHelp(): void {
    this.helpDialog().nativeElement.close();
  }

  updateSampleId(value: string): void {
    this.sampleId.set(value);
    this.sampleIdError.set(false);
  }

  submit(): void {
    if (this.sampleId().trim() === '') {
      this.sampleIdError.set(true);
      return;
    }
    this.projectCount.update((count) => count + 1);
    this.syncedAt.set(new Date());
    this.syncTip.set(true);
  }
}
