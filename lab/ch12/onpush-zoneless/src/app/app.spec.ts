import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('两页装配：改造前与改造后列表同时渲染', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-list-jitter h2')?.textContent).toContain('改造前');
    expect(compiled.querySelector('app-list-onpush h2')?.textContent).toContain('OnPush 信号版');
  });

  it('两页读数同源：改造前首渲染 getter 执行一次，共用面板显示检查计数 1', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges(); // 登记落账后 count 写入已把面板标记为待检查，补一轮检查刷新读数
    const compiled = fixture.nativeElement as HTMLElement;
    const panel = compiled.querySelector('app-list-onpush p')?.textContent ?? '';
    expect(panel).toContain('检查计数：1');
  });
});
