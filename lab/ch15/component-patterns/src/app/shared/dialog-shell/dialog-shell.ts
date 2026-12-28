import { Component, ElementRef, effect, model, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-dialog-shell',
  templateUrl: './dialog-shell.html',
  styleUrl: './dialog-shell.scss',
})
export class DialogShell {
  // 打开状态用 model：父组件既可 [(open)] 双向绑定，也可单向读
  readonly open = model(false);

  // 关闭通知只出不进：父组件在 (closed) 里做清理动作
  readonly closed = output<void>();

  // required 视图查询：<dialog> 缺失时在开发期即报错，而不是运行到 undefined（截至 Angular v22.x）
  private readonly dialogEl = viewChild.required<ElementRef<HTMLDialogElement>>('dialogEl');

  constructor() {
    // 原生 dialog 元素的模态开合命令式 API 是 showModal/close：收进 effect 后
    // 组件外只需改 open，命令式调用集中在一处，模板与父组件不触碰 DOM
    effect(() => {
      const dialog = this.dialogEl().nativeElement;
      if (this.open() && !dialog.open) {
        dialog.showModal();
      } else if (!this.open() && dialog.open) {
        dialog.close();
      }
    });
  }

  // 用户按 Esc 关闭时 dialog 发出 close 事件：把 model 同步回 false，
  // 并向父组件发出 closed，双向两侧各自归位
  onClosed(): void {
    this.open.set(false);
    this.closed.emit();
  }
}
