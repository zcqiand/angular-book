import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Contract, ContractsPage } from './contracts-page';

// mock 数据与 23.3 节的 Contract 结构保持一致，字段内容直接用于界面断言
const mockRows: Contract[] = [
  { id: 1, name: '办公场地租约', status: '履行中' },
  { id: 2, name: '设备采购合同', status: '待签署' },
];

describe('ContractsPage 列表与错误链路', () => {
  let fixture: ComponentFixture<ContractsPage>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    // 与 23.5 节登录测试同一套装配：成对提供、整体替换，一段复用三条链路
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideZonelessChangeDetection(),
      ],
    });
    fixture = TestBed.createComponent(ContractsPage);
    httpMock = TestBed.inject(HttpTestingController);
  });

  // verify 在每条用例结束后检查无悬空请求，漏 flush 的应答在这里暴露
  afterEach(() => httpMock.verify());

  it('① 列表链路：启动即请求 /api/contracts，2 行数据渲染 2 行', async () => {
    fixture.detectChanges(); // 触发组件初始化，构造函数里的 GET 随即发出
    const req = httpMock.expectOne('/api/contracts');
    expect(req.request.method).toBe('GET');
    req.flush(mockRows);
    await fixture.whenStable(); // 等 zoneless 渲染把 signal 变化画进 DOM
    const items = fixture.nativeElement.querySelectorAll('li');
    expect(items.length).toBe(2);
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('办公场地租约');
    expect(text).toContain('待签署');
  });

  it('② 错误链路：500 应答后出现错误文案与重试按钮', async () => {
    fixture.detectChanges();
    const req = httpMock.expectOne('/api/contracts');
    req.flush(null, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('加载失败，请重试');
    const button = fixture.nativeElement.querySelector('button');
    expect(button?.textContent).toContain('重试');
  });

  it('③ 重试链路：点击重试后重新请求并恢复列表', async () => {
    fixture.detectChanges();
    // 先用 500 复现错误态，重试按钮才出现在模板里
    httpMock.expectOne('/api/contracts')
      .flush(null, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.dispatchEvent(new MouseEvent('click'));
    const retryReq = httpMock.expectOne('/api/contracts'); // 同一 URL 再次命中
    expect(retryReq.request.method).toBe('GET');
    retryReq.flush(mockRows);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(2);
    expect(fixture.nativeElement.textContent).not.toContain('加载失败，请重试');
  });
});
