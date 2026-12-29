import { toSignal } from '@angular/core/rxjs-interop';

// 数据到达前，信号值是 initialValue 指定的 []
readonly items = toSignal(this.data.items$, { initialValue: [] as Item[] });