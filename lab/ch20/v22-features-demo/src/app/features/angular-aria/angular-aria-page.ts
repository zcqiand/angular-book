import { Component, ElementRef, viewChild } from '@angular/core';

@Component({
  selector: 'app-angular-aria-page',
  imports: [],
  templateUrl: './angular-aria-page.html',
})
export class AngularAriaPage {
  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');

  openDialog(): void {
    this.dlg().nativeElement.showModal();
  }
}
