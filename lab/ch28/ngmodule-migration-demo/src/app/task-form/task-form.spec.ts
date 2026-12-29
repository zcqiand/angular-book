import { TestBed } from '@angular/core/testing';
import { TaskForm } from './task-form';

describe('TaskForm', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskForm],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TaskForm);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('disables submit while title violates schema (Signal Forms)', async () => {
    const fixture = TestBed.createComponent(TaskForm);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('input[type="text"]') as HTMLInputElement;
    const button = compiled.querySelector('button') as HTMLButtonElement;
    // 空值：required 不通过，提交按钮禁用
    expect(button.disabled).toBe(true);
    // 输入 1 个字符：required 通过但 minLength(2) 不通过，schema 校验仍无效
    input.value = 'a';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
    // 输入满 2 个字符：schema 校验通过，按钮恢复可用
    input.value = 'ab';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
  });
});
