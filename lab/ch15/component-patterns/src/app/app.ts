import { Component, signal } from '@angular/core';
import { DialogShell } from './shared/dialog-shell/dialog-shell';
import { DataTableShell, ColumnDef } from './shared/data-table-shell/data-table-shell';

interface Device {
  id: number;
  name: string;
  status: string;
}

@Component({
  selector: 'app-root',
  imports: [DialogShell, DataTableShell],
  templateUrl: './app.html',
})
export class App {
  // 对话框开合状态：[(open)] 双向绑定到壳组件，页面只改这一个信号
  readonly dialogVisible = signal(false);

  // 关闭后的清理动作要撤销的状态：对话框打开期间的临时选择
  readonly selectedId = signal<number | null>(null);

  // 列定义与行数据：泛型 T 由这两份输入推断为 Device
  readonly columns: readonly ColumnDef<Device>[] = [
    { title: '设备', field: 'name' },
    { title: '状态', field: 'status' },
  ];

  readonly rows: readonly Device[] = [
    { id: 1, name: '光学镜头', status: '在库' },
    { id: 2, name: '离心转子', status: '借出' },
    { id: 3, name: '显微镜载台', status: '在库' },
  ];

  // (close) 事件入口：壳组件关闭后页面在这里做收尾
  onDialogClosed(): void {
    this.selectedId.set(null);
  }
}
