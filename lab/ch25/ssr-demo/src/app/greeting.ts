import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';

@Component({
  selector: 'app-greeting',
  template: '<p>视口宽度：{{ width }}px</p>',
})
export class Greeting {
  private readonly platformId = inject(PLATFORM_ID);
  readonly width = isPlatformBrowser(this.platformId) ? window.innerWidth : 0;
}
