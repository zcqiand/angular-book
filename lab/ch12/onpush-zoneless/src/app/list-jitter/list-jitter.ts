import { Component, inject } from '@angular/core';
import { CdCounterService } from '../cd-counter.service';

export interface ListItem {
  id: number;
  label: string;
  score: number;
}

@Component({
  selector: 'app-list-jitter',
  imports: [],
  templateUrl: './list-jitter.html',
})
export class ListJitter {
  // 服务获取：inject() 的系统讲解在第 11 章，此处按写法使用；
  // 两页读数同源，每次对照前先归零
  readonly cdCounter = inject(CdCounterService);

  // 改造前：状态散在普通字段，写入不经过任何通知通道
  keyword = '';
  items: ListItem[] = [
    { id: 1, label: '光学镜头', score: 12 },
    { id: 2, label: '离心转子', score: 9 },
    { id: 3, label: '显微镜载台', score: 15 },
    { id: 4, label: '光学标尺', score: 7 },
  ];

  // getter 在模板里被读取：每一轮检查都会执行一次，
  // bump() 登记在这里，读数统计的就是检查轮数。
  // v22 实测（lab/ch12）：渲染期间直接写信号会抛 NG0600（渲染期禁止信号写入），
  // 故登记推迟到本轮渲染结束后的微任务执行，每轮检查执行一次的语义不变
  get filtered(): ListItem[] {
    queueMicrotask(() => this.cdCounter.bump());
    return this.items.filter((row) => row.label.includes(this.keyword));
  }

  onKeyword(value: string): void {
    this.keyword = value;
  }
}
