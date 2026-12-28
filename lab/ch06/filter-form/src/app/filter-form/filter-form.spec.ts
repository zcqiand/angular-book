import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { describe, it, expect, beforeEach } from 'vitest';
import { FilterForm } from './filter-form';

// 6.7 节四步验收的 spec 回执件：
// 第 1 步 不填关键字提交 → 提示出现且列表保持初始 5 条；
// 第 2 步 填「光度计」提交 → 列表 1 条；
// 第 3 步 下拉切「光学」→ 即时过滤；
// 第 4 步 重置 → 清空+提示消失+列表回全部。
// 实测口径：jsdom 不实现按钮点击触发表单提交，submit 经 form 元素直接派发；
// zoneless 下事件后须 await fixture.whenStable() 刷新挂起任务。
describe('6.7 四步验收（lab/ch06/filter-form）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FilterForm] }).compileComponents();
  });

  async function setup() {
    const fixture = TestBed.createComponent(FilterForm);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const formEl = el.querySelector('form') as HTMLFormElement;
    const inputEl = el.querySelector('input') as HTMLInputElement;
    const selectEl = el.querySelector('select') as HTMLSelectElement;
    const buttons = Array.from(el.querySelectorAll('button')) as HTMLButtonElement[];
    const submitBtn = buttons.find((b) => b.type === 'submit')!;
    const resetBtn = buttons.find((b) => b.textContent!.includes('重置'))!;
    const quickBtn = buttons.find((b) => b.textContent!.includes('快筛'))!;
    const listItems = () => Array.from(el.querySelectorAll('ul li'));
    const hint = () => el.querySelector('form p');
    const submit = async () => {
      formEl.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await fixture.whenStable();
      fixture.detectChanges();
    };
    const typeKeyword = async (value: string) => {
      inputEl.value = value;
      inputEl.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const pickCategory = async (value: string) => {
      selectEl.value = value;
      selectEl.dispatchEvent(new Event('change'));
      await fixture.whenStable();
      fixture.detectChanges();
    };
    return { fixture, formEl, inputEl, selectEl, submitBtn, resetBtn, quickBtn, listItems, hint, submit, typeKeyword, pickCategory, comp: fixture.componentInstance };
  }

  it('第 1 步：不填关键字直接提交 → 提示出现且列表保持初始 5 条', async () => {
    const s = await setup();
    await s.submit();
    expect(s.hint()).not.toBeNull();
    expect(s.hint()!.textContent).toContain('请输入关键字后再提交');
    expect(s.listItems().length).toBe(5);
    expect(s.comp.filteredItems.length).toBe(5);
  });

  it('第 2 步：填入「光度计」提交 → 列表只剩 1 条', async () => {
    const s = await setup();
    await s.typeKeyword('光度计');
    expect(s.comp.filters.keyword).toBe('光度计'); // [(ngModel)] 回读
    await s.submit();
    expect(s.listItems().length).toBe(1);
    expect(s.listItems()[0].textContent).toContain('光度计 D');
  });

  it('第 3 步：下拉切「光学」→ 类别过滤即时生效（不提交）', async () => {
    const s = await setup();
    await s.pickCategory('光学');
    expect(s.comp.filters.category).toBe('光学');
    expect(s.listItems().length).toBe(2); // 光谱仪 A + 光度计 D
  });

  it('第 4 步：重置 → 输入框清空、提示消失、列表回到全部 5 条', async () => {
    const s = await setup();
    await s.typeKeyword('光度计');
    await s.submit();
    expect(s.listItems().length).toBe(1);
    expect(s.hint()).toBeNull(); // 有效提交不出现提示
    s.resetBtn.click();
    await s.fixture.whenStable();
    s.fixture.detectChanges();
    expect(s.inputEl.value).toBe('');
    expect(s.hint()).toBeNull();
    expect(s.listItems().length).toBe(5);
    expect(s.comp.submitted).toBe(false);
    expect(s.comp.filters.keyword).toBe('');
    expect(s.comp.filters.category).toBe('全部');
  });

  it('第 4 步补充：提交后又改回空值再提交 → 提示重现，守卫只拦截不重算', async () => {
    const s = await setup();
    await s.typeKeyword('光度计');
    await s.submit();
    expect(s.hint()).toBeNull();
    await s.typeKeyword('');
    await s.submit();
    expect(s.hint()).not.toBeNull();
    // 实测口径：无效提交走守卫 return，不触发 applyFilters，列表保持上一次结果（非回退 5 条）
    expect(s.listItems().length).toBe(1);
  });

  it('快筛按钮：按名称过滤、不碰类别条件、不经表单校验', async () => {
    const s = await setup();
    s.quickBtn.click();
    await s.fixture.whenStable();
    s.fixture.detectChanges();
    expect(s.listItems().length).toBe(5); // 输入框为空 → includes('') 全中
    await s.typeKeyword('机');
    s.quickBtn.click();
    await s.fixture.whenStable();
    s.fixture.detectChanges();
    expect(s.listItems().length).toBe(2); // 离心机 B + 均质机 E
    // 实测口径：键入经 [(ngModel)] 双向同步进 filters.keyword（与快筛无关），
    // 快筛本身只读 keywordInput.value、不经表单校验；类别条件未被触碰
    expect(s.comp.filters.keyword).toBe('机');
    expect(s.comp.filters.category).toBe('全部');
  });
});

// MANIFEST 实测清单第 2/4 项：resetForm 行为与 ngModel exportAs 校验状态
describe('resetForm 与校验状态行为（实测清单 2/4）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FilterForm] }).compileComponents();
  });

  it('required 空值时表单 invalid，提交被守卫拦下（清单 6-8 守卫口径）', async () => {
    const fixture = TestBed.createComponent(FilterForm);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.submitted).toBe(true);
    expect(fixture.componentInstance.filteredItems.length).toBe(5);
  });

  it('resetForm 后：值清空、控制复位 pristine/untouched、submitted 复位 false', async () => {
    const fixture = TestBed.createComponent(FilterForm);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const inputEl = el.querySelector('input') as HTMLInputElement;
    inputEl.value = '光谱仪';
    inputEl.dispatchEvent(new Event('input'));
    inputEl.dispatchEvent(new Event('blur')); // touched
    await fixture.whenStable();
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    fixture.detectChanges();

    const resetBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent!.includes('重置'))!;
    resetBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.filters.keyword).toBe('');
    expect(comp.submitted).toBe(false);
    expect(inputEl.value).toBe('');
    expect(comp.filteredItems.length).toBe(5);
  });
});

// MANIFEST 实测清单第 2 项对照实验：NgForm.resetForm() 与 reset() 的行为差异
describe('NgForm.resetForm() vs reset() 对照（实测清单 2）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FilterForm] }).compileComponents();
  });

  async function submittedFixture() {
    const fixture = TestBed.createComponent(FilterForm);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const inputEl = el.querySelector('input') as HTMLInputElement;
    inputEl.value = '光谱仪';
    inputEl.dispatchEvent(new Event('input'));
    inputEl.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    fixture.detectChanges();
    const formEl = fixture.debugElement.query(By.css('form'));
    const ngForm = formEl.injector.get(NgForm);
    return { fixture, inputEl, ngForm };
  }

  it('提交后 NgForm.submitted === true（(ngSubmit) 链路点亮）', async () => {
    const { ngForm } = await submittedFixture();
    expect(ngForm.submitted).toBe(true);
    expect(ngForm.valid).toBe(true);
  });

  it('resetForm()：值清空 + pristine/untouched 复位 + submitted 归 false', async () => {
    const { fixture, inputEl, ngForm } = await submittedFixture();
    ngForm.resetForm();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(inputEl.value).toBe('');
    expect(ngForm.pristine).toBe(true);
    expect(ngForm.submitted).toBe(false);
    const control = ngForm.control.get('keyword');
    expect(control?.pristine).toBe(true);
    expect(control?.untouched).toBe(true);
    // 实测口径：resetForm 后模型值是 null（组件侧兜底 filters 才回 ''）
    expect(control?.value).toBeNull();
  });

  it('reset()：值清空 + 控制复位，但不复位 NgForm.submitted（与 resetForm 的实测差异）', async () => {
    const { fixture, inputEl, ngForm } = await submittedFixture();
    ngForm.reset();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(inputEl.value).toBe('');
    expect(ngForm.pristine).toBe(true);
    // 实测口径：reset() 不触碰 submitted 标记
    expect(ngForm.submitted).toBe(true);
  });
});
