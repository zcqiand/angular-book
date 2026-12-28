import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DialogShell } from './dialog-shell';
import { installDialogStub } from '../../testing/dialog-stub';

installDialogStub();

// 宿主甲：三个槽位全部使用的典型调用方（对应正文 15.4 节清空草稿场景的形态）
@Component({
  imports: [DialogShell],
  template: `
    <app-dialog-shell [(open)]="open" (closed)="closedCount = closedCount + 1">
      <h3 dialogTitle>删除确认</h3>
      <p>正文内容甲</p>
      <div dialogActions>
        <button type="button" id="ok">确认</button>
      </div>
    </app-dialog-shell>
  `,
})
class HostA {
  readonly open = signal(false);
  closedCount = 0;
}

// 宿主乙：内容完全不同的调用方——用于双宿主对照验证壳的单点维护
@Component({
  imports: [DialogShell],
  template: `
    <app-dialog-shell [(open)]="open" (closed)="noop()">
      <span dialogTitle>标题乙</span>
      <p>无属性正文</p>
    </app-dialog-shell>
  `,
})
class HostB {
  readonly open = signal(false);
  noop(): void {}
}

describe('DialogShell（lab/ch15/component-patterns）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();
  });

  it('三个槽位按 select 选投：标题进 header、正文进兜底槽、按钮进 footer', async () => {
    const fixture = TestBed.createComponent(HostA);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('header')!.textContent).toContain('删除确认');
    expect(el.querySelector('.dialog-body')!.textContent).toContain('正文内容甲');
    expect(el.querySelector('footer')!.textContent).toContain('确认');
  });

  it('select 不匹配的内容不进具名槽：无属性正文只落兜底槽', async () => {
    const fixture = TestBed.createComponent(HostB);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const header = el.querySelector('header')!.textContent ?? '';
    expect(header).toContain('标题乙');
    expect(header).not.toContain('无属性正文');
    expect(el.querySelector('.dialog-body')!.textContent).toContain('无属性正文');
  });

  it('open model 双向：true 打开弹层（showModal）、false 关闭（close）', async () => {
    const fixture = TestBed.createComponent(HostA);
    fixture.detectChanges();
    await fixture.whenStable();
    const dlg = fixture.debugElement.query(By.css('dialog'))
      .nativeElement as HTMLDialogElement;
    const host = fixture.componentInstance;
    expect(dlg.open).toBe(false);

    host.open.set(true);
    await fixture.whenStable();
    expect(dlg.open).toBe(true);

    host.open.set(false);
    await fixture.whenStable();
    expect(dlg.open).toBe(false);
    expect(host.closedCount).toBe(1); // close() 派发 close 事件 → onClosed → (closed)
  });

  it('Esc 关闭链路：close 事件 → open 同步回 false → closed 通知父组件', async () => {
    const fixture = TestBed.createComponent(HostA);
    fixture.detectChanges();
    await fixture.whenStable();
    const dlg = fixture.debugElement.query(By.css('dialog'))
      .nativeElement as HTMLDialogElement;
    const host = fixture.componentInstance;

    host.open.set(true);
    await fixture.whenStable();
    expect(dlg.open).toBe(true);

    // 模拟浏览器 Esc：close() 先移除 open 属性再派发 close 事件（真实浏览器同序）
    dlg.close();
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(host.closedCount).toBe(1);
  });

  it('showModal 重复调用防护：open 重复置 true 只调一次 showModal', async () => {
    const fixture = TestBed.createComponent(HostA);
    fixture.detectChanges();
    await fixture.whenStable();
    const spy = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    const host = fixture.componentInstance;

    host.open.set(true);
    await fixture.whenStable();
    host.open.set(true); // 同值重写：effect 不重跑；即便重跑也有 !dialog.open 守卫
    await fixture.whenStable();

    const dlg = fixture.debugElement.query(By.css('dialog'))
      .nativeElement as HTMLDialogElement;
    expect(dlg.open).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it('双宿主对照：内容不同、壳 chrome 只有一份——遮罩与槽位结构出自壳模板', async () => {
    const fa = TestBed.createComponent(HostA);
    fa.detectChanges();
    await fa.whenStable();
    const fb = TestBed.createComponent(HostB);
    fb.detectChanges();
    await fb.whenStable();
    for (const fixture of [fa, fb]) {
      const el = fixture.nativeElement as HTMLElement;
      // 壳结构每宿主恰好一份：1 个 dialog、1 个 header、1 个 .dialog-body、1 个 footer
      expect(el.querySelectorAll('dialog').length).toBe(1);
      expect(el.querySelectorAll('header').length).toBe(1);
      expect(el.querySelectorAll('.dialog-body').length).toBe(1);
      expect(el.querySelectorAll('footer').length).toBe(1);
      // 遮罩逻辑（::backdrop 样式）只在壳 scss 一处：宿主模板无任何遮罩标记
      expect(el.querySelectorAll('.mask, .backdrop, .overlay').length).toBe(0);
    }
  });

  it('init 时 open=false：effect 首跑不误调 close（守卫空操作路径）', async () => {
    const closeSpy = vi.spyOn(HTMLDialogElement.prototype, 'close');
    const fixture = TestBed.createComponent(HostA);
    fixture.detectChanges();
    await fixture.whenStable();
    const dlg = fixture.debugElement.query(By.css('dialog'))
      .nativeElement as HTMLDialogElement;
    expect(dlg.open).toBe(false);
    expect(fixture.componentInstance.closedCount).toBe(0);
    // effect 首跑走 !open() && dialog.open=false → 两个分支都不触发
    // （close 若被调用会派发 close 事件，closedCount 即大于 0）
    const calls = closeSpy.mock.calls.length;
    closeSpy.mockRestore();
    expect(calls).toBe(0);
  });
});
