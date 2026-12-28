import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { App } from './app';
import { SearchBox } from './search-box/search-box';

// 正文 5.6 节三步演示的 spec 回执件：
// 第 1 步 键入 → value 模型同步回父组件 keyword；
// 第 2 步 点击候选 → picked 事件把 SearchItem 负载回传父组件 onPick；
// 第 3 步 核对两侧关键字一致。
describe('5.6 三步演示（lab/ch05/search-box）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  function setup() {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];
    const app = fixture.componentInstance;
    const box = fixture.debugElement
      .query(By.css('app-search-box'))
      .componentInstance as SearchBox;
    return { fixture, inputEl, buttons, app, box };
  }

  it('第 1 步：键入关键字，value 模型同步回父组件 keyword', () => {
    const { fixture, inputEl, app } = setup();
    inputEl.value = '离心机';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(app.keyword()).toBe('离心机');
    expect(inputEl.value).toBe('离心机');
  });

  it('第 2 步：点击候选按钮，picked 事件回传 SearchItem 负载', () => {
    const { fixture, buttons, app } = setup();
    const spy = vi.spyOn(app, 'onPick');
    buttons[1].click(); // 第二个候选：离心机
    fixture.detectChanges();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith({ id: 2, label: '离心机' });
  });

  it('第 3 步：两侧关键字一致（父 keyword 与子 value 同步）', () => {
    const { fixture, inputEl, app, box } = setup();
    inputEl.value = '光谱仪';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(app.keyword()).toBe(box.value());
    expect(inputEl.value).toBe(app.keyword());
  });

  it('附带：computed 派生过滤关键字跟随输入（清单 5-2 写法）', () => {
    const { fixture, inputEl, box } = setup();
    inputEl.value = 'LASER';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(box.lowered()).toBe('laser');
  });
});
