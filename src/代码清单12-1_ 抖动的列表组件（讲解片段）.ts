export interface Task {
  id: number;
  title: string;
  done: boolean;
}

export class ListJitter {
  // 列表数据：普通字段，框架无从得知它何时变化
  items: Task[] = [
    { id: 1, title: '整理需求', done: false },
    { id: 2, title: '编写周报', done: false },
    { id: 3, title: '复核账单', done: false },
  ];
  // 无关字段：只被鼠标移动写入，与列表毫无关系
  lastMoveAt = 0;

  // 过滤靠方法现算：方法在每次检查时都被调用
  filteredItems(): Task[] {
    return this.items.filter((item) => !item.done);
  }

  // 鼠标移动处理：只写无关字段，未触碰列表数据
  onMouseMove(): void {
    this.lastMoveAt = Date.now();
  }
}