import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-info-card',
  imports: [MatCardModule],
  templateUrl: './info-card.html',
})
export class InfoCard {
  readonly title = '今日预约';
  readonly content = '3 台设备待检，2 项任务进行中';
}
