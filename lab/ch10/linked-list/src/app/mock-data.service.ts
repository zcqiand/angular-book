import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface Item {
  id: number;
  label: string;
  score: number;
}

@Injectable({ providedIn: 'root' })
export class MockDataService {
  // Observable 数据源：模拟一次异步到达的列表请求（约 300ms）
  readonly items$: Observable<Item[]> = of([
    { id: 1, label: '光学镜头', score: 12 },
    { id: 2, label: '离心转子', score: 9 },
    { id: 3, label: '显微镜载台', score: 15 },
    { id: 4, label: '光学标尺', score: 7 },
  ]).pipe(delay(300));
}
