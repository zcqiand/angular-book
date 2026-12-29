export class ChartPanel implements OnInit {
  width = 0;
  height = 0;

  ngOnInit(): void {
    const canvas = document.querySelector('canvas');
    this.width = canvas?.clientWidth ?? 0;   // ngOnInit 已能查到节点，但读到的是画布默认尺寸（如 300×150）而非容器真实布局值；未挂载或无布局环境才会读到 0
    this.height = canvas?.clientHeight ?? 0;
  }

  startPolling(): void {
    setInterval(() => this.loadData(), 500); // 每 500 毫秒拉一次数据；没有任何清理代码
  }

  loadData(): void {
    // 拉取图表数据，实现与本节主题无关，此处省略
  }
}