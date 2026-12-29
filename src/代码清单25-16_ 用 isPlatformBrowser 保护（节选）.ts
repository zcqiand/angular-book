import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';

export class Greeting {
  private readonly platformId = inject(PLATFORM_ID);
  readonly width = isPlatformBrowser(this.platformId) ? window.innerWidth : 0;
}