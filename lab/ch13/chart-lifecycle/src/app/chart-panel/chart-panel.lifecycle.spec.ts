import {
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  afterNextRender,
  afterRenderEffect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartPanel } from './chart-panel';

// 实测补充件（非清单文件）：四大主张的探针用例，读数全部记入工程 README 与章节回执
interface Tick {
  label: string;
  t: number;
}

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function fmt(ticks: Tick[]): string {
  return ticks.map((tick) => `${tick.label}@${Math.round(tick.t)}`).join(' | ');
}

// 探针组件：复刻 ChartPanel 形态，挂钩全部登记时间戳
@Component({
  template: `<section><canvas #chartHost></canvas></section>`,
})
class Probe implements OnDestroy {
  readonly chartHostOpt = viewChild<ElementRef<HTMLCanvasElement>>('chartHost');
  readonly requiredHost = viewChild.required<ElementRef<HTMLCanvasElement>>('chartHost');
  readonly phaseSig = signal(0);
  readonly writeSig = signal(0);
  readonly ticks: Tick[] = [];
  private readonly destroyRef = inject(DestroyRef);
  // 主张①：渲染前（ngOnInit）读尺寸的对照项，宿主经 ElementRef 定位，避免跨用例串台
  private readonly host = inject(ElementRef<HTMLElement>);

  constructor() {
    // 主张①：构造期画布尚未创建，查询结果与尺寸读数
    const canvasAtConstructor = this.host.nativeElement.querySelector('canvas');
    this.push(
      'constructor:canvas=' +
        String(canvasAtConstructor) +
        ' rect=' +
        (canvasAtConstructor
          ? `${canvasAtConstructor.getBoundingClientRect().width.toFixed(1)}`
          : 'N/A')
    );
    // 主张④：渲染前（构造期）非必需查询读值
    this.push('constructor:viewChild(optional)=' + String(this.chartHostOpt()));
    // 主张④补充：required 版渲染前读值行为。编译诊断 NG8118 会静态拦截
    // required 查询的构造期直读（实测记录，见 README）；此处动态访问绕过
    // 静态诊断，取运行期真实行为读数
    try {
      const readRequired = (
        this as unknown as { requiredHost: () => unknown }
      ).requiredHost;
      readRequired();
      this.push('constructor:viewChild.required=ok');
    } catch (error) {
      this.push(
        'constructor:viewChild.required threw ' +
          (error instanceof Error ? `${error.message.slice(0, 120)}` : String(error))
      );
    }

    // 主张③对照：afterNextRender 与 afterRenderEffect 的先后
    afterNextRender(() => this.push('afterNextRender'));

    afterRenderEffect({
      earlyRead: () => {
        void this.phaseSig(); // 登记依赖：变化驱动四阶段按序重跑
        const rect = this.chartHostOpt()!.nativeElement.getBoundingClientRect();
        // 主张①：earlyRead 阶段读到的容器尺寸
        this.push(`earlyRead size=${rect.width.toFixed(1)}x${rect.height.toFixed(1)}`);
      },
      write: (_prev, onCleanup) => {
        void this.writeSig(); // 对照依赖：只驱动 write 阶段重跑（重跑粒度实测）
        this.push('write');
        // 官方 spec 形态：清理函数经第二参数 onCleanup 登记（返回值是阶段值 W，
        // 不是清理函数——清单 13-7 的 return 形态实测不注册清理，见回执差异申报）
        onCleanup(() => this.push('cleanup:write'));
      },
      mixedReadWrite: () => {
        const canvas = this.chartHostOpt()!.nativeElement;
        void canvas.clientWidth;
        this.push('mixedReadWrite');
      },
      read: () => {
        this.push('read');
      },
    });

    this.destroyRef.onDestroy(() => this.push('destroyRef:onDestroy'));
  }

  ngOnInit(): void {
    this.push('ngOnInit');
    // 主张①：ngOnInit（渲染前口径）读画布尺寸——清单 13-1 的读数形态
    const canvasAtNgOnInit = this.host.nativeElement.querySelector('canvas');
    this.push(
      'ngOnInit:canvas=' +
        (canvasAtNgOnInit
          ? `rect=${canvasAtNgOnInit.getBoundingClientRect().width.toFixed(1)}x${canvasAtNgOnInit
              .getBoundingClientRect()
              .height.toFixed(1)} clientWidth=${canvasAtNgOnInit.clientWidth}`
          : 'null')
    );
    // 主张④：ngOnInit 时点非必需查询读值
    this.push('ngOnInit:viewChild(optional)=' + String(this.chartHostOpt()));
  }

  ngOnDestroy(): void {
    this.push('ngOnDestroy');
  }

  push(label: string): void {
    this.ticks.push({ label, t: performance.now() });
  }
}

// 主张③补充：可选阶段省略合法性（只注册 earlyRead 与 write，清单 13-5 形态）
@Component({
  template: `<section><canvas #chartHost></canvas></section>`,
})
class OmitProbe {
  readonly chartHostOpt = viewChild<ElementRef<HTMLCanvasElement>>('chartHost');
  readonly ticks: string[] = [];

  constructor() {
    afterRenderEffect({
      earlyRead: () => {
        void this.chartHostOpt()!.nativeElement.clientWidth;
        this.ticks.push('earlyRead');
      },
      write: () => {
        this.ticks.push('write');
      },
    });
  }
}

// 主张②前半：旧写法（无任何清理）定时器在销毁后仍在运行
const leakedTimerIds: number[] = [];

@Component({ template: '' })
class OldTimer {
  readonly counter = signal(0);

  constructor() {
    // 与清单 13-1 同形态：setInterval 无任何清理代码
    leakedTimerIds.push(
      window.setInterval(() => this.counter.update((value) => value + 1), 250)
    );
  }
}

describe('生命周期四大主张实测（lab/ch13 探针）', () => {
  let probeFixture: ComponentFixture<Probe>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    await TestBed.compileComponents();
  });

  afterEach(() => {
    try {
      probeFixture.destroy();
    } catch {
      // 已销毁或未创建时忽略
    }
    document.body.querySelectorAll('ng-component, section').forEach((el) => el.remove());
  });

  afterAll(() => {
    // 旧写法探针的定时器按设计无人清理，测试收尾代为停止，避免泄漏进其他用例
    leakedTimerIds.forEach((id) => window.clearInterval(id));
  });

  it('主张③+④：四阶段次序、afterNextRender 对照、查询时机与 required 读值行为', async () => {
    probeFixture = TestBed.createComponent(Probe);
    document.body.appendChild(probeFixture.nativeElement);
    probeFixture.detectChanges();
    await probeFixture.whenStable();

    const labels = probeFixture.componentInstance.ticks.map((tick) => tick.label);
    const constructorTicks = probeFixture.componentInstance.ticks.filter((tick) =>
      tick.label.startsWith('constructor:')
    );
    // 主张④：构造期非必需查询读到 undefined
    expect(labels).toContain('constructor:viewChild(optional)=undefined');
    // 主张④补充：required 版构造期读值行为（实测记录，不预设）
    const requiredTick = constructorTicks.find((tick) => tick.label.startsWith('constructor:viewChild.required'));
    expect(requiredTick).toBeDefined();
    // 渲染就绪后非必需查询读到元素实例
    expect(probeFixture.componentInstance.chartHostOpt()).toBeDefined();
    // 主张③：ngOnInit 先于渲染后各阶段（同一 tick 内连续执行，序位断言；时间戳读数入 README）
    const seq = probeFixture.componentInstance.ticks.map((tick) => tick.label);
    const ngOnInitIdx = seq.indexOf('ngOnInit');
    const earlyReadIdx = seq.findIndex((label) => label.startsWith('earlyRead'));
    const writeIdx = seq.indexOf('write');
    const mixedIdx = seq.indexOf('mixedReadWrite');
    const readIdx = seq.indexOf('read');
    expect(ngOnInitIdx).toBeGreaterThan(-1);
    expect(earlyReadIdx).toBeGreaterThan(ngOnInitIdx);
    expect(earlyReadIdx).toBeLessThan(writeIdx);
    expect(writeIdx).toBeLessThan(mixedIdx);
    expect(mixedIdx).toBeLessThan(readIdx);
    // 主张①：earlyRead 阶段读到的尺寸记录（读数入 README）
    const sizeTick = probeFixture.componentInstance.ticks.find((tick) =>
      tick.label.startsWith('earlyRead size=')
    )!;
    expect(sizeTick).toBeDefined();
  });

  it('主张③：重跑粒度=按阶段各自追踪；write 清理函数先于下一轮 write 执行', async () => {
    probeFixture = TestBed.createComponent(Probe);
    document.body.appendChild(probeFixture.nativeElement);
    probeFixture.detectChanges();
    await probeFixture.whenStable();
    await wait(120);

    const comp = probeFixture.componentInstance;
    const firstRun = comp.ticks.filter((tick) => /^(earlyRead|write|mixedReadWrite|read)/.test(tick.label)).length;
    expect(firstRun).toBe(4);

    // 只被 earlyRead 读取的信号变化：实测只有 earlyRead 重跑（重跑粒度读数）
    const run1End = comp.ticks.length;
    comp.phaseSig.set(1);
    probeFixture.detectChanges();
    await probeFixture.whenStable();
    await wait(120);
    const rerunEarlyRead = comp.ticks.slice(run1End).filter((tick) => tick.label.startsWith('earlyRead')).length;
    const rerunWrite = comp.ticks.slice(run1End).filter((tick) => /^(write|mixedReadWrite|read|cleanup:write)$/.test(tick.label)).length;
    expect(rerunEarlyRead).toBe(1);
    expect(rerunWrite).toBe(0);

    // 只被 write 读取的信号变化：实测 write 重跑，且上一轮 write 的清理函数先执行
    const beforeWriteRerun = comp.ticks.length;
    comp.writeSig.set(1);
    probeFixture.detectChanges();
    await probeFixture.whenStable();
    await wait(120);

    const labels = comp.ticks.map((tick) => tick.label);
    // 探针原始时序直接入回执/README（console 输出供实测记录）
    console.log('PROBE_TICKS=' + JSON.stringify(comp.ticks));
    const slice = labels.slice(beforeWriteRerun);
    const cleanupIdxInSlice = slice.indexOf('cleanup:write');
    const writeIdxInSlice = slice.indexOf('write');
    expect(cleanupIdxInSlice).toBeGreaterThan(-1);
    expect(writeIdxInSlice).toBeGreaterThan(cleanupIdxInSlice);
    // 该轮重跑只有 write（earlyRead 未随之重跑）
    expect(slice.filter((label) => label.startsWith('earlyRead')).length).toBe(0);
    expect(slice.filter((label) => /^(mixedReadWrite|read)$/.test(label)).length).toBe(0);

    // 销毁时清理函数是否执行（实测读数，不做硬断言；结果记 README 与回执）
    const ticksBeforeDestroy = comp.ticks.length;
    probeFixture.destroy();
    const destroyTicks = comp.ticks.slice(ticksBeforeDestroy).map((tick) => tick.label);
    console.log(
      'CLEANUP_ON_DESTROY=' +
        (destroyTicks.length ? destroyTicks.join(',') : '(no ticks)') +
        ' | cleanup_seen_before_destroy=' +
        labels.includes('cleanup:write')
    );
  });

  it('主张③补充：只注册 earlyRead 与 write 两阶段合法运行（清单 13-5 形态）', async () => {
    const omitFixture = TestBed.createComponent(OmitProbe);
    omitFixture.detectChanges();
    await omitFixture.whenStable();
    expect(omitFixture.componentInstance.ticks).toEqual(['earlyRead', 'write']);
    omitFixture.destroy();
  });

  it('主张②前半：旧写法组件销毁后定时器仍在运行（计数读数）', async () => {
    const oldFixture = TestBed.createComponent(OldTimer);
    oldFixture.detectChanges();
    await oldFixture.whenStable();
    const counterBeforeDestroy = oldFixture.componentInstance.counter();
    oldFixture.destroy();
    await wait(1200);
    const counterAfterDestroy = oldFixture.componentInstance.counter();
    // 无清理：销毁后 1200ms 内计数仍在增长
    expect(counterAfterDestroy).toBeGreaterThan(counterBeforeDestroy);
    oldFixture.componentInstance; // 读数入 README
  });

  it('主张②后半：ChartPanel 销毁后定时器停止（计数读数）', async () => {
    const cleanFixture = TestBed.createComponent(ChartPanel);
    cleanFixture.detectChanges();
    await cleanFixture.whenStable();
    // 存活期内计数增长（定时器按 1s 间隔运行）
    const pointsAlive = cleanFixture.componentInstance.points();
    await wait(1250);
    const pointsAfterTick = cleanFixture.componentInstance.points();
    expect(pointsAfterTick).not.toBe(pointsAlive);
    // 销毁后计数停止
    cleanFixture.destroy();
    const pointsAtDestroy = cleanFixture.componentInstance.points();
    await wait(1500);
    expect(cleanFixture.componentInstance.points()).toBe(pointsAtDestroy);
  });
});
