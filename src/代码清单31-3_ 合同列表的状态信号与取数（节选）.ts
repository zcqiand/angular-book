export class ContractsListComponent {
  private readonly api = inject(ContractsService);
  private readonly dialog = inject(MatDialog);

  readonly items = signal<Contract[]>([]);
  readonly total = signal(0);
  readonly status = signal("");
  readonly keyword = signal("");
  // B6 加载态：首屏即视为加载中（首帧不渲染空表壳；refetch 走 per-widget 加载中）
  readonly loading = signal(true);
  readonly mode = signal<Mode>({ kind: "idle" });
  readonly deleteTarget = signal<Contract | null>(null);
  // 2.4-19② toast.error 等价：删除失败页内提示条（receipts-list 同款，错误可见不吞）
  readonly error = signal<string | null>(null);

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      const res = await firstValueFrom(
        this.api.contractsListContracts(
          compactParams({
            page: 1,
            pageSize: 50,
            status: (this.status() || undefined) as ContractStatus | undefined,
            keyword: this.keyword() || undefined,
          }),
        ),
      );
      this.items.set(Array.isArray(res.items) ? res.items : []);
      this.total.set(typeof res.total === "number" ? res.total : 0);
    } finally {
      this.loading.set(false);
    }
  }