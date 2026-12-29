import { Component } from '@angular/core';

@Component({
  selector: 'app-greeting',
  template: '<p>视口宽度：{{ width }}px</p>',
})
export class Greeting {
  readonly width = window.innerWidth;
}