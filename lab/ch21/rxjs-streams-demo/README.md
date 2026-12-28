# rxjs-streams-demo（lab/ch21 实测工程）

第 21 章「RxJS、管道与可观测数据流」的验证工程：搜索防抖、请求取消（switchMap）、takeUntilDestroyed 退订、AsyncPipe 与 toSignal 两种展示方案、自定义纯管道 TruncatePipe 及其单元测试。三个搜索页同屏展示，书稿中的代码清单 21-1 与 21-3、21-5 与 21-6 逐字对应本工程文件。

## 运行命令

```bash
npm install
npm run build   # ng build，EXIT 0（150.76 kB initial）
npm start       # ng serve，打开 http://localhost:4200，三个搜索页同屏
npm test        # ng test --no-watch，2 个测试文件 9 个用例全过
```

实测环境：Node v24.15.0 / npm 11.12.1 / Angular 22.3.4（CLI 22.3.2，均在 ^22.2.0 范围内）/ rxjs 7.8.2（^7.8.0 范围内）/ TypeScript 6.0.3 / vitest 4.1.12（jsdom 环境）。

## 页面构成

| 区块 | 组件 | 对应清单 |
| --- | --- | --- |
| 方案一 AsyncPipe | `src/app/search/search-page.ts` + `search-page.html` | 清单 21-1 / 21-3（逐字） |
| 方案二 toSignal | `src/app/search/search-page.to-signal.ts` + `.html` | 清单 21-4 形态 |
| 对照 mergeMap | `src/app/search/search-page.mergemap.ts` + `.html` | 清单 21-2 写法 |
| 纯管道 | `src/app/pipes/truncate.pipe.ts` + `truncate.pipe.spec.ts` | 清单 21-5 / 21-6（逐字） |

## mock 后端

工程不连真实后端：`src/app/testing/mock-search-backend.interceptor.ts` 短路拦截 `/api/search`，按关键字返回带编号的结果（`结果:<关键字>#1/#2`，空关键字返回空数组），并逐条记录请求日志（序号 seq、时间戳 time、关键字 q、延迟 latencyMs）、取消登记（请求被退订且未投递回包）与回包投递日志。延迟默认 150ms，可按关键字单独设定（实测里用来构造「先慢后快」的对照场景）。

## 实测记录（2026-12-28，留档 `_work/test-run-4.log` 与 `_work/measure-evidence.json`）

### 1. 防抖：逐键输入期间零请求，停顿后仅一次请求

按 60ms 间隔输入 a → ab → abc 后停顿：连续敲键期间（第 3 键后立即检查）请求日志 0 条；停顿超过防抖窗后日志恰好 1 条，请求序号与时间戳如下：

```json
{"seq":1,"time":"2026-12-28T15:14:50.719Z","q":"abc","latencyMs":150}
```

对应真实浏览器的表现：DevTools 网络面板里只出现一次 `/api/search?q=abc`。distinctUntilChanged 的去重行为同样由它保证——相同关键字的原地踏步输入不会产生新请求。

另记录一条与两方案都有关的行为：页面打开后（订阅初始空关键字 + 300ms 防抖窗）会发出一条 q 为空的请求：

```json
{"seq":1,"time":"2026-12-28T15:14:50.148Z","q":"","latencyMs":150}
```

这条请求的来源是 toObservable 在订阅时发出当前值（空串），AsyncPipe 方案与 toSignal 方案都会出现；服务端忽略空串即可（本工程 mock 返回空数组）。

### 2. switchMap：旧请求被取消，慢回包无法污染新结果

构造「先慢后快」场景：输入 a（慢 600ms），停顿后再输入 ab（快 80ms）。请求日志两条（seq1 q=a、seq2 q=ab），取消登记一条：

```json
{"seq":1,"time":"2026-12-28T15:14:52.025Z","q":"a"}
```

慢请求在快请求发出时被退订（取消登记），其回包没有投递；最终渲染只含 `结果:ab#1/#2`，旧关键字结果 `结果:a#` 不出现。判定依据是 mock 拦截器的退订登记与投递日志：switchMap 在新值到来时退订上一个内部请求，HttpClient 的请求随之中止（截至 Angular v22.x）。

### 3. mergeMap 对照：旧请求不取消，慢回包晚到并成为最终渲染

同样的输入序列与延迟，仅把 switchMap 换成 mergeMap（清单 21-2 写法）：取消登记 0 条（旧请求不退订），回包投递顺序为：

```text
q=ab  2026-12-28T15:14:53.450Z（快回包先到）
q=a   2026-12-28T15:14:53.544Z（慢回包最后到）
```

最终渲染被晚到的慢回包覆盖为 `结果:a#1/#2`（旧关键字）——乱序回包污染实测成立，这正是清单 21-1 选 switchMap 而不是 mergeMap 的原因。

### 4. takeUntilDestroyed：注入上下文免参调用成立，销毁后无残留订阅

字段初始化处的 `takeUntilDestroyed()` 免参调用成立（组件正常创建、输入后请求照常发出）。组件销毁后再写 `keyword.set('zzz')`，等待 500ms 请求日志仍为 0 条——整条外层流已随组件销毁退订。

### 5. toSignal：字段初始化立即订阅，首帧空关键字请求经防抖窗发出

toSignal 方案（清单 21-4 形态）在字段初始化时建立订阅（注入上下文内一次），空关键字请求在防抖窗 300ms 后发出，序号与时间戳：

```json
{"seq":1,"time":"2026-12-28T15:14:55.698Z","q":"","latencyMs":150}
```

即正文所说「首帧会以空关键字发出一次请求」实测成立——发出时机在防抖窗之后，不是首帧同步发出；正文按条件式表述并指向本实测记录。

### 6. AsyncPipe 新值申请检查（对照第 12 章触发侧第 4 条）

OnPush 宿主 + `{{ value$ | async }}`：流发出新值后视图不动（尚无检查轮次），下一次检查执行后视图刷新——新值由管道在收到 Observable 新值时申请检查，机制与第 12 章表 12-1 触发侧第 4 条一致。

### 7. TruncatePipe 单元测试 3 用例

`npm test` 中 truncate.pipe.spec.ts 三用例全部通过：超过上限时截断并补省略号（41 字符 → 40 字符 + …）、恰好等于上限时原样返回、空值返回空串。

### 8. 两方案各渲染一次

AsyncPipe 方案在防抖用例渲染出 `结果:abc#1`、在取消用例渲染出 `结果:ab#1`；toSignal 方案渲染出 `结果:rx#1`。两种展示方案在本工程各完成一次真实渲染。

## 测试汇总

`npm test`（ng test --no-watch，vitest 4.1.12 / jsdom）：2 个测试文件 9 个用例全部通过，EXIT 0。

## 与第 21 章练习的衔接

- 练习 1：把 `search-page.ts` 的 `debounceTime(300)` 依次改成 100 与 800，各测一轮输入，对照网络面板请求数。
- 练习 2：临时移除 `distinctUntilChanged` 再测一轮，观察相同关键字重复触发请求的行为，测完复原。
