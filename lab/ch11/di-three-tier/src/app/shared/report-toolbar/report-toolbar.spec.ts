import { TestBed } from '@angular/core/testing';
import { ConfigService } from '../../core/config.service';
import { ReportToolbar } from './report-toolbar';

describe('report-toolbar 的三层 provider 行为', () => {
  it('根级 ConfigService 被覆盖后，组件读到替换值', () => {
    TestBed.configureTestingModule({
      providers: [
        // useValue 直接给出配置形状：组件注入 ConfigService 时拿到的就是这份替换值
        { provide: ConfigService, useValue: { appName: 'test-app', pageSize: 5 } },
      ],
    });
    const fixture = TestBed.createComponent(ReportToolbar);
    // zoneless 下无须等待变化检测：注入发生在组件构造阶段，实例字段此刻已就绪
    expect(fixture.componentInstance.appName).toBe('test-app');
  });

  it('两个兄弟实例各自持有 LocalStateService，互不共享', () => {
    TestBed.configureTestingModule({});
    const first = TestBed.createComponent(ReportToolbar);
    const second = TestBed.createComponent(ReportToolbar);
    first.componentInstance.state.bump();
    // 一方加 1 后另一方仍为 0：providers 写在组件上，实例随各自组件建立
    expect(second.componentInstance.state.count()).toBe(0);
    expect(first.componentInstance.state.count()).toBe(1);
  });
});
