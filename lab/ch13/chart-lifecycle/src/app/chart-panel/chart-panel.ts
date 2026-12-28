import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  inject,
  signal,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-chart-panel',
  templateUrl: './chart-panel.html',
  styleUrl: './chart-panel.css',
})
export class ChartPanel {
  // 渲染前查询读值拿不到节点；required 让漏写模板引用变量
  // 在开发期即报错，而非运行期拿到 undefined（截至 Angular v22.x）
  readonly chartHost = viewChild.required<ElementRef<HTMLCanvasElement>>('chartHost');

  // 依赖信号：变化后驱动 afterRenderEffect 按阶段各自重跑
  readonly points = signal([18, 32, 25, 41, 30]);
  readonly caption = signal('本周样本量');

  // 阶段间传值经由信号：earlyRead 写入真实布局尺寸，供后续阶段读取
  readonly containerSize = signal<{ width: number; height: number } | null>(null);

  // 定时器句柄放在实例字段上，销毁路径据此清理
  private timerId: number | undefined;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // 构造期拿不到节点与可用尺寸，尺寸读取放进渲染后的最早阶段
    afterRenderEffect({
      earlyRead: () => {
        const rect = this.chartHost().nativeElement.getBoundingClientRect();
        this.containerSize.set({ width: rect.width, height: rect.height });
      },
      // 写阶段执行绘制；onCleanup 在下一轮重跑前清掉上一轮柱形，避免叠画
      write: (prev, onCleanup) => {
        this.drawChart();
        onCleanup(() => this.clearChart());
      },
      mixedReadWrite: () => {
        const canvas = this.chartHost().nativeElement;
        // 读写混合：先读阶段一写入的真实宽度，再据此写出无障碍描述
        const innerWidth = this.containerSize()?.width ?? canvas.clientWidth;
        canvas.setAttribute('aria-label', `${this.caption()}：柱状图，画布宽 ${innerWidth}px`);
      },
      read: () => {
        // 收尾只读：核对绘制结果已写进画布缓冲尺寸
        return this.chartHost().nativeElement.width;
      },
    });

    // 销毁路径：回调在组件销毁时执行一次，定时器随销毁释放
    this.destroyRef.onDestroy(() => {
      clearInterval(this.timerId);
    });

    // 定时刷新依赖信号，模拟图表的持续更新，同时制造销毁后仍在运行的问题场景
    this.timerId = window.setInterval(() => {
      const next = this.points().map((value) =>
        Math.max(5, value + Math.round((Math.random() - 0.5) * 6))
      );
      this.points.set(next);
    }, 1000);
  }

  private drawChart(): void {
    const canvas = this.chartHost().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    // 画布缓冲尺寸按容器布局尺寸设定，绘制坐标全部落在真实尺寸内
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    const bars = this.points();
    const barWidth = width / bars.length;
    ctx.fillStyle = '#4a6fa5';
    bars.forEach((value, index) => {
      const barHeight = (value / 50) * height;
      ctx.fillRect(index * barWidth + 4, height - barHeight, barWidth - 8, barHeight);
    });
  }

  private clearChart(): void {
    const canvas = this.chartHost().nativeElement;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
}
