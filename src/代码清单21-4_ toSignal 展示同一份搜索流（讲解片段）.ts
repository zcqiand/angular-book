// 与 AsyncPipe 的差异从此处开始：订阅在注入上下文建立一次，组件拿到的是信号
readonly results = toSignal(this.results$, { initialValue: [] as SearchResult[] });