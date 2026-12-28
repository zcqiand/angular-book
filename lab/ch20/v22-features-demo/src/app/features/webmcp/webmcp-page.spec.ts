import { Injectable, inject, provideExperimentalWebMcpTools, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WebMcpPage } from './webmcp-page';

// 表 20-1 第六行再核实：集成入口实测——22.3.4 实装 provideExperimentalWebMcpTools / declareExperimentalWebMcpTool。
// 端到端「AI 助手调用工具」需要浏览器侧原生 WebMCP 客户端（Chromium 无此面，polyfill 属 lock 外依赖），
// 本 spec 只测：注册 provider 引导不炸 + execute 回调在注入上下文中可 inject 并产出 content 形态。
@Injectable({ providedIn: 'root' })
class ContractStore {
  detail(): string {
    return 'contract-detail';
  }
}

function makeDescriptor() {
  return {
    name: 'get_contract',
    description: '读取合同详情',
    execute: () => {
      const store = inject(ContractStore);
      return { content: [{ type: 'text' as const, text: store.detail() }] };
    },
  };
}

describe('WebMcpPage 集成入口', () => {
  afterEach(() => {
    document.body.querySelectorAll('app-webmcp-page').forEach((el) => el.remove());
  });

  it('页面渲染清单 20-6 内容（tools 数组展示）', async () => {
    TestBed.configureTestingModule({
      imports: [WebMcpPage],
      providers: [provideZonelessChangeDetection()],
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(WebMcpPage);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('get_contract');
    expect(fixture.nativeElement.textContent).toContain('读取合同详情');
  });

  it('provideExperimentalWebMcpTools 注册工具：带 provider 引导组件不炸', async () => {
    TestBed.configureTestingModule({
      imports: [WebMcpPage],
      providers: [provideZonelessChangeDetection(), provideExperimentalWebMcpTools([makeDescriptor()])],
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(WebMcpPage);
    document.body.appendChild(fixture.nativeElement);
    expect(() => fixture.detectChanges()).not.toThrow();
    await fixture.whenStable();
    expect(fixture.componentInstance.manifest.tools.length).toBe(1);
  });

  it('execute 回调在注入上下文中执行：inject 可取服务并返回 text content', async () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideExperimentalWebMcpTools([makeDescriptor()])],
    });
    const descriptor = makeDescriptor();
    const result = TestBed.runInInjectionContext(() => descriptor.execute());
    expect(result.content[0].text).toBe('contract-detail');
  });
});
