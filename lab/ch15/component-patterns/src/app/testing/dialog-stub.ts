// jsdom（30.1.3）未实现 <dialog> 的 showModal/close（typeof 均为 undefined，
// 实测探针读数，见 README），本文件装最小 stub 补齐行为语义：
// - showModal()：置 open 属性（真实 API 还含焦点与 top layer，测试不涉及）
// - close()：先移除 open 属性再派发 close 事件——与真实浏览器行为一致
//   （open 先移除、事件后派发，onClosed 里 effect 重跑时 dialog.open 已为 false，
//   守卫不会重复调用 close，不形成事件循环）
// 除 spec 文件外不得引入。
let installed = false;

export function installDialogStub(): void {
  if (installed) {
    return;
  }
  installed = true;

  const proto = HTMLDialogElement.prototype;

  proto.showModal = function showModal(this: HTMLDialogElement): void {
    this.setAttribute('open', '');
  };

  proto.close = function close(this: HTMLDialogElement): void {
    if (this.hasAttribute('open')) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    }
  };
}
