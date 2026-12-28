import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartPanel } from './chart-panel';

// 形态示例：生命周期时序与清理行为的实测数据以 lab/ch13 回执为准
describe('ChartPanel 生命周期', () => {
  let fixture: ComponentFixture<ChartPanel>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ChartPanel],
      providers: [provideZonelessChangeDetection()],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(ChartPanel);
  });

  afterEach(() => {
    document.body.querySelectorAll('app-chart-panel').forEach((el) => el.remove());
  });

  it('首次渲染后容器尺寸非零', async () => {
    // getBoundingClientRect 对未挂载元素返回 0，先挂进文档再渲染
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const canvas = fixture.nativeElement.querySelector('canvas') as HTMLCanvasElement;
    expect(canvas.getBoundingClientRect().width).toBeGreaterThan(0);
  });

  it('组件销毁后定时器不再更新数据', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.destroy();
    const before = fixture.componentInstance.points();
    await new Promise((resolve) => setTimeout(resolve, 1500));
    expect(fixture.componentInstance.points()).toEqual(before);
  });
});
