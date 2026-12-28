import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';
import { AngularAriaPage } from './angular-aria-page';

// 第 15 章模态语义逐条核：showModal 自带遮罩、Esc 自带关闭、close 对未打开元素是空操作。
// 壳与 ARIA 属性不依赖 @angular/aria 包（C045 口径：原语接入与否不影响壳的行为）。
describe('AngularAriaPage dialog 模态语义', () => {
  let fixture: ComponentFixture<AngularAriaPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [AngularAriaPage],
      providers: [provideZonelessChangeDetection()],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(AngularAriaPage);
    document.body.appendChild(fixture.nativeElement);
  });

  afterEach(() => {
    document.body.querySelectorAll('app-angular-aria-page').forEach((el) => el.remove());
  });

  function dialog(): HTMLDialogElement {
    return fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
  }

  it('壳与 ARIA 属性：role/aria-modal/aria-labelledby 在位', () => {
    fixture.detectChanges();
    const dlg = dialog();
    expect(dlg.getAttribute('role')).toBe('dialog');
    expect(dlg.getAttribute('aria-modal')).toBe('true');
    expect(dlg.getAttribute('aria-labelledby')).toBe('dlg-title');
  });

  it('showModal() 打开：open 属性在位（模态遮罩由 UA 的 ::backdrop 提供）', () => {
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();
    expect(dialog().open).toBe(true);
  });

  it('Esc 关闭语义：真实 Escape 键盘事件关闭对话框（UA 触发 cancel；合成 dispatchEvent 不跑默认动作）', async () => {
    fixture.detectChanges();
    dialog().showModal();
    expect(dialog().open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(dialog().open).toBe(false);
  });

  it('close() 对未打开元素是空操作：不抛错且保持关闭', () => {
    fixture.detectChanges();
    const dlg = dialog();
    expect(() => dlg.close()).not.toThrow();
    expect(dlg.open).toBe(false);
  });
});
