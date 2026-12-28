import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignalFormsPage } from './signal-forms-page';

// 表 20-1 第一行复测：清单 20-1 三步闭环（form(signal(...)) + [formField] + required）
describe('SignalFormsPage 三步闭环', () => {
  let fixture: ComponentFixture<SignalFormsPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [SignalFormsPage],
      providers: [provideZonelessChangeDetection()],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(SignalFormsPage);
  });

  afterEach(() => {
    document.body.querySelectorAll('app-signal-forms-page').forEach((el) => el.remove());
  });

  it('第一步 form(signal(...)) 建模：空值时 required 生效，invalid() 为真', () => {
    expect(fixture.componentInstance.f.name().value()).toBe('');
    expect(fixture.componentInstance.f.name().invalid()).toBe(true);
  });

  it('第二步 [formField] 绑定：输入后值同步进模型', async () => {
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '合同A';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(fixture.componentInstance.f.name().value()).toBe('合同A');
  });

  it('第三步 required 校验：有效值后 invalid() 转假，提示消失', async () => {
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.f.name().invalid()).toBe(true);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '合同A';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.f.name().invalid()).toBe(false);
    expect(fixture.nativeElement.textContent).not.toContain('名称不能为空');
  });
});
