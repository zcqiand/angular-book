import { Component, ElementRef, effect, model, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-dialog-shell',
  templateUrl: './dialog-shell.html',
})
export class DialogShell {
  // 打开状态是纯粹的值：双向模型，父组件可用 [(open)] 绑定（第 5 章口径）
  readonly open = model(false);

  // 关闭通知是事件：只报结果不同步状态，负载为空
  readonly closed = output<void>();

  // 弹层元素由查询持有：required 把「元素必然存在」写成类型约束（第 13 章口径）
  readonly dialogEl = viewChild.required<ElementRef<HTMLDialogElement>>('dialogEl');

  constructor() {
    // open 是壳内唯一的开关：effect 随变更检测重跑，open 变化即同步到原生元素
    // （第 9 章副作用口径：只做动作，不产出值）
    effect(() => {
      const dialog = this.dialogEl().nativeElement;
      if (this.open()) {
        dialog.showModal();
      } else {
        // close 对未打开的元素是空操作：首次执行时 open 为 false，不会误关
        dialog.close();
      }
    });
  }

  onClosed(): void {
    // Esc 关闭只改了原生元素：先同步回 open，两侧状态保持一致
    this.open.set(false);
    // 壳只负责通知：父组件在 (closed) 里决定关闭后的清理动作
    this.closed.emit();
  }
}