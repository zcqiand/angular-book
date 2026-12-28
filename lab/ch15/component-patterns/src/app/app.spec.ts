import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, it, expect, beforeEach } from 'vitest';
import { App } from './app';
import { installDialogStub } from './testing/dialog-stub';

installDialogStub();

describe('演示页 App（lab/ch15/component-patterns）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('表格渲染两列三行：列头与字段值来自 columns/rows 两份输入', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const ths = Array.from(el.querySelectorAll('th')).map((th) => th.textContent!.trim());
    expect(ths).toEqual(['设备', '状态']);
    const tds = Array.from(el.querySelectorAll('tbody td')).map(
      (td) => td.textContent!.trim(),
    );
    expect(tds).toEqual(['光学镜头', '在库', '离心转子', '借出', '显微镜载台', '在库']);
  });

  it('对话框默认关闭；点按钮后 [(open)] 打开弹层', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const dlg = fixture.debugElement.query(By.css('dialog'))
      .nativeElement as HTMLDialogElement;
    expect(dlg.open).toBe(false);

    const btn = fixture.nativeElement.querySelector('.toolbar button') as HTMLButtonElement;
    btn.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.dialogVisible()).toBe(true);
    expect(dlg.open).toBe(true);
  });

  it('关闭链路：(closed) → onDialogClosed 把 selectedId 撤回 null', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const app = fixture.componentInstance;
    app.selectedId.set(2);
    app.dialogVisible.set(true);
    await fixture.whenStable();
    expect(app.selectedId()).toBe(2);

    // 模拟 Esc 关闭：close() 移除 open 属性并派发 close 事件
    const dlg = fixture.debugElement.query(By.css('dialog'))
      .nativeElement as HTMLDialogElement;
    dlg.close();
    await fixture.whenStable();
    expect(app.dialogVisible()).toBe(false);
    expect(app.selectedId()).toBeNull();
  });
});
