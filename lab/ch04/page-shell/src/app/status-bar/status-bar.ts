import { Component } from '@angular/core';

@Component({
  selector: 'app-status-bar',
  imports: [],
  templateUrl: './status-bar.html',
})
export class StatusBar {
  readonly status = '3 台设备在线';
}
