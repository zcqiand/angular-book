import { Component } from '@angular/core';
import manifest from './webmcp-tools.json';

@Component({
  selector: 'app-webmcp-page',
  imports: [],
  templateUrl: './webmcp-page.html',
})
export class WebMcpPage {
  readonly manifest = manifest;
}
