readonly chartHost = viewChild.required<ElementRef<HTMLCanvasElement>>('chartHost');
readonly canvasWidth = signal(0);   // 阶段间传值经由信号：earlyRead 写入，write 读取

constructor() {
  afterRenderEffect({
    // 阶段一 earlyRead：只读布局尺寸。容器此刻已完成渲染，量到的是真实布局值
    earlyRead: () => {
      this.canvasWidth.set(this.chartHost().nativeElement.clientWidth);
    },
    // 阶段二 write：写 DOM。读阶段一存入的宽度铺设画布
    write: () => {
      this.chartHost().nativeElement.width = this.canvasWidth();
    },
    // 阶段三 mixedReadWrite：读写混合。又读布局又改样式，读写互相打断，尽量少用
    mixedReadWrite: () => {
      const canvas = this.chartHost().nativeElement;
      canvas.style.height = `${Math.round(canvas.clientWidth / 2)}px`;
    },
    // 阶段四 read：收尾只读。只读不写，量取最终布局供核对
    read: () => {
      const rect = this.chartHost().nativeElement.getBoundingClientRect();
      console.log('画布最终布局', rect.width, rect.height);
    },
  });
}