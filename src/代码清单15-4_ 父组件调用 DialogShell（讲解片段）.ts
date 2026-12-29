import { Component, signal } from '@angular/core';
import { DialogShell } from './dialog-shell';

@Component({
  selector: 'app-demo-page',
  imports: [DialogShell],
  template: `
    <button type="button" (click)="dialogVisible.set(true)">清空草稿</button>

    <app-dialog-shell [(open)]="dialogVisible" (closed)="onClosed()">
      <h3 dialogTitle>清空草稿</h3>
      <p>共 {{ drafts().length }} 条草稿将被删除，此操作不能恢复。</p>
      <div dialogActions>
        <button type="button" (click)="dialogVisible.set(false)">取消</button>
        <button type="button" (click)="clearDrafts()">确认清空</button>
      </div>
    </app-dialog-shell>
  `,
})
export class DemoPage {
  // 双向绑定的事实来源：壳内的关闭按钮与父组件的打开按钮写同一个值
  readonly dialogVisible = signal(false);
  readonly drafts = signal(['季度小结', '报销单说明', '会议纪要']);

  clearDrafts(): void {
    this.drafts.set([]);
    // 写 open 触发壳内 effect 执行 close()，不直接操作原生元素
    this.dialogVisible.set(false);
  }

  onClosed(): void {
    // 关闭后的清理动作：壳不替父组件决定关闭意味着什么，收尾写在这里
    console.log(`对话框已关闭，当前草稿 ${this.drafts().length} 条`);
  }
}