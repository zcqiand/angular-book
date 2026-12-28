import { Component } from '@angular/core';

export interface CardItem {
  id: number;
  name: string;
}

@Component({
  selector: 'app-card-list',
  imports: [],
  templateUrl: './card-list.html',
})
export class CardList {
  // 卡片数据由组件自身持有，@for 渲染时以 id 作为身份键
  readonly cards: CardItem[] = [
    { id: 1, name: '光谱仪 A' },
    { id: 2, name: '离心机 B' },
    { id: 3, name: '显微镜 C' },
  ];
}
