import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CounterStore, ServiceDecoratorPage } from './service-decorator-page';

// 表 20-1 第二行复测：清单 20-2 声明与 inject() 消费；无参 @Service() 自动根级 provided（对齐 lab/ch11 口径）
describe('ServiceDecoratorPage @Service() 消费', () => {
  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ServiceDecoratorPage],
      providers: [provideZonelessChangeDetection()],
    });
    await TestBed.compileComponents();
  });

  afterEach(() => {
    document.body.querySelectorAll('app-service-decorator-page').forEach((el) => el.remove());
  });

  it('无参 @Service() 声明：TestBed.inject 取件且两次注入同一实例（根级单例）', () => {
    const a = TestBed.inject(CounterStore);
    const b = TestBed.inject(CounterStore);
    expect(a).toBe(b);
  });

  it('组件内 inject(CounterStore) 取到同一根级实例，increment 更新 count', async () => {
    const root = TestBed.inject(CounterStore);
    const fixture = TestBed.createComponent(ServiceDecoratorPage);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();
    await fixture.whenStable();
    expect(root.count()).toBe(1);
  });
});
