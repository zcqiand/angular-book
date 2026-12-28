import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CdCounterService } from '../cd-counter.service';

export interface ListItem {
  id: number;
  label: string;
  score: number;
}

@Component({
  selector: 'app-list-onpush',
  imports: [],
  templateUrl: './list-onpush.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListOnpush {
  readonly cdCounter = inject(CdCounterService);

  // 状态与派生全部走信号：写入即显式通知，无须额外通道
  readonly keyword = signal('');
  readonly items = signal<ListItem[]>([
    { id: 1, label: '光学镜头', score: 12 },
    { id: 2, label: '离心转子', score: 9 },
    { id: 3, label: '显微镜载台', score: 15 },
    { id: 4, label: '光学标尺', score: 7 },
  ]);

  readonly filtered = computed(() =>
    this.items().filter((row) => row.label.includes(this.keyword()))
  );

  // 登记位置与改造前对齐在各自的检查入口：事件与信号写入是本组件
  // 仅有的两个通知来源，bump() 放在这里，读数统计的就是显式通知次数；
  // 无关区域的鼠标移动不经过任何入口，读数不动
  onKeyword(value: string): void {
    this.cdCounter.bump();
    this.keyword.set(value);
  }
}
