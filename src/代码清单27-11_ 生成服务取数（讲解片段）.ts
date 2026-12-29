// 路线二：生成服务供数，toSignal 桥接成信号
private readonly contractsService = inject(ContractsService);
private readonly contractsResponse = toSignal(this.contractsService.listContracts({ offset: 0, limit: 20 }));
contracts = computed(() => this.contractsResponse()?.items ?? []);