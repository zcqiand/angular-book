import { Component, signal } from '@angular/core';
import { ListPageBefore } from './list/list-page-before';
import { ListPageAfter } from './list/list-page-after';

@Component({
  selector: 'app-root',
  imports: [ListPageBefore, ListPageAfter],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
})
export class App {
  // 对照切换：优化前 / 优化后两页并存，页面上直接切换；构建轮状态见 README
  readonly page = signal<'before' | 'after'>('before');
}
