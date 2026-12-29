readonly chartHost = viewChild.required<ElementRef<HTMLCanvasElement>>('chartHost');
readonly canvasWidth = signal(0);
readonly canvasHeight = signal(0);
readonly dataSize = signal(5);      // 柱形数量：变化时驱动读取它的阶段重跑，图表随之重绘

constructor() {
  afterRenderEffect({
    // 阶段一 earlyRead：只读布局尺寸。渲染完成后量到的宽高才是容器的真实布局值
    earlyRead: () => {
      const host = this.chartHost().nativeElement;
      this.canvasWidth.set(host.clientWidth);
      this.canvasHeight.set(host.clientHeight);
    },
    // 阶段二 write：写 DOM。devicePixelRatio 把 CSS 尺寸换算成物理像素，高分屏上笔画才不模糊
    write: () => {
      const canvas = this.chartHost().nativeElement;
      const width = this.canvasWidth();
      const height = this.canvasHeight();
      // 容器尺寸为 0（如容器被隐藏）时直接放弃本次绘制，避免后续除零与无意义绘制
      if (width <= 0 || height <= 0) {
        return;
      }
      const ratio = window.devicePixelRatio;
      // 先定物理像素尺寸再缩放坐标系：canvas.width 一旦赋值会重置画布状态，次序不能颠倒
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return;   // 拿不到 2D 上下文的极少数环境直接放弃本次绘制，不抛错中断渲染流程
      }
      ctx.scale(ratio, ratio);
      const barWidth = width / this.dataSize();   // 柱形宽度均分容器
      for (let i = 0; i < this.dataSize(); i++) {
        const barHeight = Math.round(((i + 1) / this.dataSize()) * height * 0.8);
        ctx.fillRect(i * barWidth, height - barHeight, barWidth * 0.8, barHeight);
      }
    },
  });
}