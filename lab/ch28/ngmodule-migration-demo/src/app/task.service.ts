import { Injectable, signal } from '@angular/core';

export interface Task {
  id: number;
  title: string;
  estimate: number;
  done: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private nextId = 4;

  tasks: Task[] = [
    { id: 1, title: '盘点 NgModule 特征', estimate: 1, done: true },
    { id: 2, title: '逐级升级依赖', estimate: 2, done: false },
    { id: 3, title: '迁移控制流模板', estimate: 3, done: false },
  ];

  // 28.7 修复后形态：定时刷新改写信号——zoneless 下由信号显式触发变更检测（第 12 章条件清单口径）
  readonly lastRefreshed = signal<Date>(new Date(0));

  constructor() {
    setInterval(() => {
      this.lastRefreshed.set(new Date());
    }, 5000);
  }

  add(title: string, estimate: number): void {
    this.tasks = [
      ...this.tasks,
      { id: this.nextId, title, estimate, done: false },
    ];
    this.nextId += 1;
  }

  toggle(id: number): void {
    this.tasks = this.tasks.map((task) =>
      task.id === id ? { ...task, done: !task.done } : task
    );
  }
}
