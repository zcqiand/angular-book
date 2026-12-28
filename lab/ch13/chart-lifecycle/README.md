# chart-lifecycle — 第 13 章生命周期实测工程（lab/ch13）

第 13 章（viewChild / afterRenderEffect / 销毁闭环）四大主张的独立验证工程。
清单 13-7~13-11 逐字落盘（13-7 含实测清单第 3 项申报的 earlyRead 信号传值改动）；
探针用例在 `chart-panel.lifecycle.spec.ts`（实测补充件，非清单文件）。

## 版本口径

| 项 | 版本 |
| --- | --- |
| Node | v24.15.0 |
| @angular/* | 22.3.4（满足 ^22.2.0） |
| @angular/cli、@angular/build | 22.3.2 |
| vitest | 4.1.12（^4.0.8 口径） |
| @vitest/browser-playwright | 4.1.12 + playwright |
| typescript | 6.0.3 |
| 测试浏览器 | ChromiumHeadless（真实 Chromium Headless Shell 161.0.8219.4） |

## 运行步骤

```bash
npm install --legacy-peer-deps   # 首次安装（peer 冲突需 legacy 标记）
npx ng build chart-lifecycle     # 生产构建；实测 EXIT=0，Initial total 116.83 kB
npx ng test chart-lifecycle --no-watch            # 全量用例（jsdom 或缺浏览器时降级）
npx ng test chart-lifecycle --no-watch --browsers=ChromiumHeadless   # 实测口径：真实 Chromium
npm start                        # dev server，目视核对图表面板
```

实测环境说明：jsdom 无布局引擎，`getBoundingClientRect` 恒为 0，主张①/③的尺寸读数必须在
真实 Chromium 下跑（`--browsers=ChromiumHeadless`）。测试报告含 console 读数可用
`--reporters=junit --output-file=_work/junit.xml` 导出。

## 实测读数（2026-12-28，单次代表性运行，探针 tick 原始序列）

### PROBE_TICKS（探针完整时序，t=performance.now() 毫秒）

```
constructor:canvas=null rect=N/A                          t≈1328.9
constructor:viewChild(optional)=undefined                 t≈1328.9
constructor:viewChild.required threw NG0951: Child query result is required but no value is available. (v22.angular.dev/errors/NG0951)
ngOnInit                                                  t≈1329.4
ngOnInit:canvas=rect=300.0x150.0 clientWidth=300          t≈1329.4
ngOnInit:viewChild(optional)=[object Object]              t≈1329.4
earlyRead size=300.0x150.0                                t≈1329.5
write                                                     t≈1329.5
afterNextRender                                           t≈1329.5（夹在 write 与 mixedReadWrite 之间）
mixedReadWrite                                            t≈1329.5
read                                                      t≈1329.5
earlyRead size=300.0x150.0                                t≈1459.5（phaseSig 变化→仅 earlyRead 重跑）
cleanup:write                                             t≈1591.3（writeSig 变化→清理先执行）
write                                                     t≈1591.3（仅 write 重跑）
```

### 主张①：渲染前取容器尺寸 vs 渲染后阶段取真实尺寸

| 时点 | 读数（宿主已挂 document.body 的真实 Chromium） |
| --- | --- |
| 构造期 | canvas=null（画布尚未创建） |
| ngOnInit | rect=300.0x150.0 clientWidth=300（canvas 默认尺寸，元素已随模板创建进 DOM） |
| earlyRead 阶段 | size=300.0x150.0（宿主 section 实际布局尺寸） |
| jsdom 环境 | 恒为 0（无布局引擎） |

读数结论：**「渲染前只能读到 0」在构造期成立（元素不存在），但 ngOnInit 时画布已在 DOM
且可读到 300×150（canvas 默认尺寸）**。「0」的读数只在两种场景出现：元素未接入布局树
（未挂 body）或 jsdom 类无布局环境。正文的对照设计（渲染前读不到可用尺寸 → 渲染后阶段
读到真实尺寸）方向成立，但「渲染前=0」的表述需限定场景，见回执差异申报 D1。

### 主张②：销毁后定时器行为（计数读数）

- 旧写法（清单 13-1 形态，setInterval 无清理）：销毁后等待 1200ms，counter 仍在增长
  （`counterAfterDestroy > counterBeforeDestroy` 断言通过）→ 定时器在销毁后持续运行。
- 新写法（ChartPanel，DestroyRef.onDestroy 内 clearInterval）：销毁后等待 1500ms，
  points 计数不再变化（相等断言通过）→ 定时器已随销毁释放。

### 主张③：四阶段时序与重跑粒度

表 13-1 逐行对读：

| 行 | 表内口径 | 实测读数 | 判定 |
| --- | --- | --- | --- |
| 创建 | 构造先于 ngOnInit，ngOnInit 先于渲染后各阶段 | 构造 t≈1328.9 < ngOnInit 1329.4 < earlyRead 1329.5 | 一致 |
| 首次渲染 | 查询信号渲染前读不到节点；四阶段按 earlyRead→write→mixedReadWrite→read | 构造期 optional=undefined、required 抛 NG0951；四阶段次序实测一致；但 ngOnInit 时查询已解析（见主张①） | 次序一致；「渲染前读不到节点」需限定构造期（D1） |
| 输入更新 | 依赖变化后各阶段按原次序重跑 | **按阶段各自追踪**：phaseSig 只被 earlyRead 读取→仅 earlyRead 重跑（write/mrw/read 均未重跑）；writeSig 只被 write 读取→仅 write 重跑 | **不一致，差异申报 D2** |
| 销毁 | ngOnDestroy 与 onDestroy 先后以实测为准 | ngOnDestroy → afterRenderEffect 清理 → destroyRef:onDestroy（见下） | 读数回填：ngOnDestroy 先于 DestroyRef 回调 |

补充实测：

- afterNextRender 与 afterRenderEffect 同 tick 交错执行，位置在 write 之后、
  mixedReadWrite 之前。
- 可选阶段省略合法：只注册 earlyRead+write 的探针按序各跑一次（清单 13-5 形态）。
- 同阶段多个注册按登记次序运行（官方文档口径，本工程未做多实例对照）。

### 清理函数语义（重要实测发现，回执差异申报 D3）

afterRenderEffect spec 形态下，阶段回调的**返回值是阶段值**（传给下一阶段当 Signal，
官方 API 文档签名：`write: (prev: Signal<E>, onCleanup) => W`），**不是清理函数**。
清理函数必须经回调第二参数 `onCleanup` 登记：

- 清理函数执行时机（onCleanup 形态实测）：(a) 该阶段重跑前先执行上一轮清理
  （cleanup:write t≈1591.3 先于 write t≈1591.3 同毫秒、序位在前）；(b) 组件销毁时执行，
  次序为 **ngOnDestroy → cleanup:write → destroyRef:onDestroy**。
- 清单 13-7 现文 write 用 `return () => this.clearChart()` 形态：实测该返回值被静默当作
  阶段值 W 传给 mixedReadWrite，**clearChart 永远不会被调用**（两轮运行 tick 中均无清理
  执行记录），且无任何报错。13-7 内「返回的清理函数在下一轮重跑前清掉上一轮柱形」注释
  不成立。本工程按实测清单逐字落盘保留原形态（未申报不许改），实改需编排层裁决锚位
  （改为 `write: (_prev, onCleanup) => { this.drawChart(); onCleanup(() => this.clearChart()); }`）。
  注意：即使不改，本例也无叠画问题——drawChart 内 `canvas.width = width` 赋值本身会重置
  画布缓冲。

### 主张④：viewChild 信号查询时机

| 时点 | viewChild(optional) | viewChild.required |
| --- | --- | --- |
| 构造期（渲染前） | undefined | 运行期抛 NG0951（Child query result is required but no value is available）；编译期 NG8118 诊断会拦截构造期直读，探针用动态访问绕过后测得运行期行为 |
| ngOnInit | 已解析（[object Object]） | 可用 |
| 渲染就绪后 | 元素实例 | 元素实例 |

「undefined → element 就绪」链路成立；undefined 窗口仅构造期，ngOnInit 已可读。
required 版的报错形态：编译诊断 NG8118（构造期直读）+ 运行期 NG0951（动态访问）。

### 清单 13-10 provider 裁决（实测清单第 2 项）

`provideZonelessChangeDetection()` 在 @angular/core 22.3.4 仍导出、标注 @publicApi 20.2、
无 @deprecated 标记——**合法**。v22 zoneless 为默认行为下该 provider **非必需**
（不提供时用例同样通过）。清单 13-10 保留它是无害的显式声明，建议编排层裁决去留。

### 验收 4 步对照

1. npm start 目视：无头环境以 chromium spec 用例「首次渲染后容器尺寸非零」代替
   （真实布局下 rect 非 0，断言通过）。
2. 定时刷新 1s：主张②后半用例覆盖（存活期计数增长断言通过）。
3. 路由离开销毁组件：工程未配路由（f05 自报待裁决项），以 `fixture.destroy()` 等价销毁
   手段覆盖；销毁后定时器停止读数见主张②。
4. npm test：8/8 用例通过（ChromiumHeadless）。

## 差异申报索引（细节见 receipts-ch013/receipt-01.md）

- D1 「渲染前读到 0」需限定场景（构造期成立；ngOnInit 已读到 300×150；0 见于未挂载/jsdom）。
- D2 表 13-1 行 3「各阶段按原次序重跑」不成立——重跑粒度=按阶段各自追踪。
- D3 清单 13-7 write 返回值形态的清理注释不成立（返回值=阶段值 W，非清理函数）。
- D4 跨阶段传值官方机制：上一阶段返回值以 Signal 传入下一阶段（13-7 初稿返回值无人消费
  的正解是消费该参数，实测已按信号传值落盘，两种形态均合法，编排层裁决）。

## 工程结构

```
src/app/
├── chart-panel/            清单 13-7~13-10（chart-panel.ts/.html/.css/.spec.ts）
│   └── chart-panel.lifecycle.spec.ts   实测补充件（探针，非清单）
├── projection/             清单 13-3 补全（ChildCardComponent/CardShell + 对照 spec）
├── app.ts / app.html       清单 13-11 + app.html 补齐
└── app.config.ts           zoneless 默认（provider 裁决注释）
```
