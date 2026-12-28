import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { Component, InjectionToken, Service, inject, injectAsync, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ConfigService } from '../core/config.service';
import { ReportExportService } from './report-export.service';

// 实验件：@Service() 可用性实测载体（导入来源 @angular/core）
@Service()
class CounterStoreSvc {
  readonly count = signal(0);
}

@Component({
  selector: 'app-service-probe',
  template: '{{ store.count() }}',
})
class ServiceProbe {
  readonly store = inject(CounterStoreSvc);
}

const MISSING_TOKEN = new InjectionToken<string>('missing.token');

// 实验件读数落盘：vitest 报告器不回显 console，写入 _work/ 供回执引用（/_work 已 gitignore）
function recordReading(line: string): void {
  const dir = path.join(process.cwd(), '_work');
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, 'experiment-readings.txt'), line + '\n', 'utf8');
}

describe('@Service() 可用性实测（实验件）', () => {
  it('无参 @Service() 声明后，TestBed.inject 可取实例且为同一根级实例', () => {
    TestBed.configureTestingModule({});
    const a = TestBed.inject(CounterStoreSvc);
    const b = TestBed.inject(CounterStoreSvc);
    expect(a).toBe(b);
  });

  it('组件不经 providers 直接注入 @Service() 服务', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ServiceProbe);
    expect(fixture.componentInstance.store).toBeTruthy();
    fixture.componentInstance.store.count.set(2);
    expect(fixture.componentInstance.store.count()).toBe(2);
  });
});

describe('injectAsync() 调用形态实测（实验件）', () => {
  it('清单 11-7 形态：字段为取件函数，调用后取得动态导入的服务实例', async () => {
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(ReportExportService);
    const exporter = await svc.exporter();
    expect(exporter.export('di')).toBe('exported:di');
  });
});

describe('inject() 注入上下文边界实测（实验件）', () => {
  it('脱离注入上下文调用 inject() 抛错，错误信息原文记录', () => {
    let captured: unknown = null;
    function outside(): void {
      inject(CounterStoreSvc);
    }
    try {
      outside();
    } catch (e) {
      captured = e;
    }
    expect(captured).toBeInstanceOf(Error);
    recordReading('INJECT_OUTSIDE_MSG: ' + (captured as Error).message);
    expect((captured as Error).message.length).toBeGreaterThan(0);
  });
});

describe('optional 缺失返回值口径实测（实验件）', () => {
  it('无 provider 时 inject(TOKEN, {optional: true}) 的返回值判定', () => {
    TestBed.configureTestingModule({});
    const value = TestBed.runInInjectionContext(() =>
      inject(MISSING_TOKEN, { optional: true })
    );
    const isNull = value === null;
    const isUndefined = value === undefined;
    recordReading(`OPTIONAL_READING: isNull=${isNull} isUndefined=${isUndefined}`);
    // 两者互斥，具体读数以运行输出为准；d.ts 口径为 null
    expect(isNull || isUndefined).toBe(true);
    expect(isNull && isUndefined).toBe(false);
  });

  it('ConfigService 默认值回退：令牌缺失时读到内置默认 appName', () => {
    TestBed.configureTestingModule({});
    expect(TestBed.inject(ConfigService).appName).toBe('di-three-tier');
  });
});

// injectAsync 同时验证类型面：exporter 字段类型为 () => Promise<HeavyExporter>
describe('injectAsync 签名补充实测（实验件）', () => {
  it('两次调用返回同一实例（auto-provided 根级缓存）', async () => {
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(ReportExportService);
    const first = await svc.exporter();
    const second = await svc.exporter();
    expect(first).toBe(second);
  });
});
