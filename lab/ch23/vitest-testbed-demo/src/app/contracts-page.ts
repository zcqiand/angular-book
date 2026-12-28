import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

// 与 23.3 节合同卡片组件共用同一条数据结构，测试的 mock 数据按它来构造
export interface Contract {
  id: number;
  name: string;
  status: string;
}

@Component({
  selector: 'app-contracts-page',
  template: `
    @if (error()) {
      <p>加载失败，请重试</p>
      <button (click)="retry()">重试</button>
    } @else {
      <ul>
        @for (row of rows(); track row.id) {
          <li>{{ row.name }}（{{ row.status }}）</li>
        } @empty {
          <li>暂无数据</li>
        }
      </ul>
    }
  `,
})
export class ContractsPage {
  private readonly http = inject(HttpClient);
  // 两个状态各自独立成 signal：列表态与错误态互不干扰，模板分别读取
  readonly rows = signal<Contract[]>([]);
  readonly error = signal(false);

  constructor() {
    // 请求在构造函数的注入上下文里发出，保证测试的 detectChanges 一触发就能拦到
    this.load();
  }

  load(): void {
    this.http.get<Contract[]>('/api/contracts').subscribe({
      next: (data) => {
        this.rows.set(data);
        this.error.set(false);
      },
      error: () => {
        this.rows.set([]);
        this.error.set(true);
      },
    });
  }

  // 重试没有单独的请求逻辑，直接复用 load：成功与失败的分支自然同样生效
  retry(): void {
    this.load();
  }
}
