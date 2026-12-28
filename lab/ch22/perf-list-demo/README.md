# perf-list-demo —— 第 22 章性能优化实测工程

一个列表页的优化前后对照工程：优化前页（默认检查、统计图直接渲染、hero 直接引 PNG、行按 `$index` 对齐）与优化后页（OnPush + signal、统计图 `@defer`、hero 用 NgOptimizedImage 引 WebP、行按 `item.id` 对齐）在同一工程里切换对照。第 22 章表 22-2 登记口径的原始数值全部来自本文件的实测记录。

## 采集环境

- Node v24.15.0（Node 24 口径）
- Angular CLI 22.3.2 / Angular 22.3.4（`^22.2.0` 范围内，截至 Angular v22.x）
- TypeScript 6.0.3 / vitest 4.1.12 / jsdom 30.1.3
- 构建一律 production（`ng build` 默认配置）
- 浏览器实测条件说明：本工程的生产环境是一台无图形界面的构建机，DevTools 的 Performance/Network/Elements 面板读数不可得。三项面板口径的替代探针见各节说明；换到有浏览器的机器时，按本文命令与本页操作即可用 DevTools 复测一遍，读数记在这里。

## 采集命令

```bash
npm install
npm run build        # production 构建，产物在 dist/perf-list-demo/browser
# 逐文件统计（第 8 章同一口径）
find dist/perf-list-demo/browser -type f -print0 | xargs -0 ls -l | sort -k5 -nr
npm test             # vitest 单测，实测探针全部跑在这里
```

实测探针的原始读数由 spec 内的记录函数逐行写入运行时目录 `_work/measure-evidence.json`（JSONL，每行一条；该目录不入库，下文各节读数即取自最近一次运行，重跑 `npm test` 可复现）。

## 页面切换与文件清单

- `src/app/app.html`：切换开关（「优化前 / 优化后」两个按钮，`@if` 渲染对应页面组件）。
- `src/app/list/list-page-before.ts`（清单 22-2）/ `list-page-after.ts`（清单 22-3）：两页组件类。
- `src/app/list/list-page-before.html`：直接 `<img src="assets/hero.png">`、`@for ... track $index`、`<app-stats-panel />` 直接渲染、复选框无 `[checked]` 绑定（DOM 状态由浏览器自己持有）。
- `src/app/list/list-page-after.html`：`<img ngSrc="assets/hero.webp" width="640" height="360" priority ...>`、`@for ... track item.id`、`@defer (on viewport)` 包住统计图、`[checked]="item.done"` 数据驱动。
- `src/app/stats-panel/`：自绘条形统计图（三行：样本 A=62 / 样本 B=48 / 样本 C=77，div 宽度按值占比），无图表库。
- `src/app/mock-items.ts`：LabItem（id/title/status/done），40 行，id 1-40。
- `public/assets/hero.png`（2400×1350，836875 字节）与 `hero.webp`（640×360，10066 字节）。
- 实测探针：`src/app/list/perf-measure.spec.ts`（OnPush 行 + track 行）、`src/app/image-timing-measure.spec.ts`（NgOptimizedImage 行 + 首屏合计行）。

## OnPush 行：无关移动的过滤重算与重绘读数

计数口径（代码级探针，两页组件文件零改动）：过滤重算次数 = LabItem 数组上的 `filter` 执行次数（探针挂在 `Array.prototype.filter` 上，只统计元素含 id/title/status 的数组）；检查取值次数 = 模板读列表绑定（`filteredItems()` / `visibleItems()`）的次数，即第 12 章 12.2 节口径里「检查到达列表」的轮数；DOM 写入次数 = MutationObserver 对 rows 容器记录的变更条数。操作：页面容器上派发 10 次 mousemove（无关移动只写 `lastMoveAt`，与列表数据无关），每次移动后跑一轮检查。

| 读数 | 优化前页 | 优化后页 |
| ---- | ---- | ---- |
| 无关移动次数 | 10 | 10 |
| 过滤重算（filter 执行） | **10** | **0** |
| 检查取值（模板读列表） | 10 | 10 |
| 列表数组引用稳定性（两次取值同引用） | false（逐轮新建） | true（computed 缓存） |
| DOM 写入（MutationObserver） | 0 | 0 |

读法：检查两页都照常进行（各 10 轮，检查次数没有归零）；收窄发生在检查内部——优化前过滤每轮重算一遍，优化后依赖未变期间 computed 复用缓存、零重算，列表数组引用稳定，行绑定取值不变。DOM 写入两页都是 0：优化前页移动期间绑定取值本来就与上轮相同（标题、状态徽标没变），优化后页连数组引用都没变。

## @defer 行：构建产物逐文件统计

三轮构建，除待测项外组件与素材状态如下（素材两件始终都在 `public/assets`，随 assets 配置全量复制到产物）：

- B1 优化前基准：只装优化前页（统计图直接渲染，统计图组件进主包）。
- B2 优化后：只装优化后页（统计图在 `@defer` 块内）。
- B2b 优化后 defer 摘除：只装优化后页、`@defer` 块换成直接渲染——用来把「搬出主包」的净贡献从整页改动里拆出来。

| 轮次 | main（字节） | Initial total（构建器口径） | 延迟块 | index.html |
| ---- | ---- | ---- | ---- | ---- |
| B1 优化前 | 120469（120.47 kB） | 120.57 kB | 无 | 782 字节 |
| B2 优化后 | 22924（22.92 kB） | 141.65 kB | 有（见下） | 833 字节 |
| B2b 优化后 defer 摘除 | 128905（128.91 kB） | 129.01 kB | 无 | 782 字节 |

B2 的 Initial chunk 构成：`main-B344EBTN.js`（22.92 kB）+ `chunk-IHPCBKQA.js`（118.62 kB，Initial 级共享块）+ styles 105 B；共享块被 `index.html` 用 `modulepreload` 预载。B2 新增的延迟块逐字：**`chunk-NZXMNNFV.js | stats-panel | 1.74 kB`**（延迟文件统计 1736 字节）。终态工程（两页并存+切换）复测一次：main 26.56 kB / Initial total 146.99 kB / 延迟块 `chunk-BXTM23LU.js | stats-panel | 66 B`。

读法：主包确实变小（128.91 kB → 22.92 kB），但 Initial total 反而升高（129.01 kB → 141.65 kB，+12.64 kB）——共享块把主包让出的部分接了回来。这正是「主包变小不等于首屏变轻」在本工程的实测形态：延迟出去的是轻量统计图块时，首屏合计不减反增。延迟块本身 1.74 kB，占首屏代价的增量远小于其体积。

## track 行：DOM 复用与乱序插入（代码级探针）

DevTools Elements 面板在本环境不可用，判定走代码级探针：抓行节点 DOM 引用逐个比对（重排前后同引用=复用）；行内状态用勾选框的 DOM 状态承载——优化前页的勾选框没有 `[checked]` 绑定，勾选状态归 DOM 所有（第 8 章 8.4 节口径）。行内容对照读节点的 `data-id` 属性与标题文本。

- 优化前页（track $index），重排=数组整体反转：
  - 节点按位置复用 40/40；按 id 口径比对也是 40——注记：这个 40 是行绑定未刷新的产物（见下一条），不是「按 id 复用」。
  - **行绑定未随数据刷新**：反转后位置 0 的 `data-id` 属性仍是 `1`（数据已换成 id 40）。Angular 22.3.4 实态：track $index 同键位换引用走就地更新路径，行视图不重新渲染。
  - 乱序插入（头部插入 id 41）后：勾选标记所在位置（第 3 行，0 起第 2 位）对应的数组项已是 id 2 ≠ 原勾选 id 3，**错位=是**；该行 `data-id` 属性实读 `3`（冻在旧值）。
- 优化后页（track item.id），头部插入 id 41：
  - 节点按 id 复用 40/40，节点随数据移动（id 3 的节点从第 3 行走到第 4 行：位置 2 → 3）；
  - 勾选标记所在节点渲染 item 3（`data-id` 实读 `3`），**错位=否**。

读法：按位置对齐时，节点留在原地、数据换了行而行的显示跟不上去，DOM 状态（勾选框）留在原位——「行内状态跟着位置错走」在本工程实测成立；按 id 对齐时节点跟着数据走，状态随行走，不错位。

## NgOptimizedImage 行：渲染属性与报错形态

优化后页 hero 图渲染出的完整 OuterHTML（逐字）：

```html
<img _ngcontent-a-c3586153481="" ngsrc="assets/hero.webp" width="640" height="360" priority="" alt="实验室照片" loading="eager" fetchpriority="high" decoding="sync" ng-img="true" src="assets/hero.webp">
```

逐项：`srcset` 未出现、`sizes` 未出现（未配多档素材与 sizes 声明，响应式 srcset 属素材侧工程）；`fetchpriority="high"` 出现（priority 生效路径）；`loading="eager"`、`decoding="sync"` 由指令补全；`ngsrc` 属性名被指令改写并补出真实 `src`。`index.html` 里没有 build 期生成的图片 preload 提示——priority 在本版本只落到运行时属性，不自动生成预载标签（如实记录，不凭文档印象断言）。

缺固有尺寸报错形态（探针组件只写 `ngSrc`、不写 width/height，开发期采集）：报错以异常抛出（非 console.error），逐字：

```text
NG02954: The NgOptimizedImage directive (activated on an <img> element with the `ngSrc="assets/hero.webp"`) has detected that these required attributes are missing: "width", "height". Including "width" and "height" attributes will prevent image-related layout shifts. To fix this, include "width" and "height" attributes on the image tag or turn on "fill" mode with the `fill` attribute.
```

素材字节数：hero.png 836875 字节（2400×1350）→ hero.webp 10066 字节（640×360），差 83 倍。图片字节数的改善来自素材按展示宽度出图，指令本身不改变图片文件。

## 首屏合计行：冷加载与行内操作响应（探针口径）

本环境无 Performance 面板，以下读数是 **jsdom 探针口径**（vitest 环境内 `performance.now()` 实测），不是 DevTools 读数；同机同命令可复现，数值随环境浮动，只看量级与前后差。

| 读数 | 优化前页 | 优化后页 |
| ---- | ---- | ---- |
| 首次渲染耗时（组件创建到首帧渲染完成） | 28.723 ms | 20.542 ms |
| 行状态切换响应（勾选 → change → 检查轮完成 → DOM 更新） | 7.740 ms | 3.493 ms |
| 行展开（details/summary 点击到 open 翻转） | jsdom 未实现 details 点击翻转，实测 `detailsToggled=false`，点击到判定耗时 0.601 ms | 同左，0.134 ms |

参考：同探针另一轮读数为 42.757/17.853 ms（首帧）与 10.763/2.266 ms（行状态切换），两轮方向一致。行展开交互的浏览器级读数，换到有 DevTools 的机器按上文命令复测后记在本节。

## 可比性口径

每行指标的优化前/优化后两轮，除待测项外其余状态一致：

- OnPush 行两轮：同一工程、同一 mock 数据、同一探针口径，仅检查策略与状态载体不同（清单 22-2 vs 22-3）。
- @defer 行三轮：B1/B2/B2b 的组件装法见该节表格，素材两件全量在盘（assets 配置全量复制，两轮产物里 hero.png/webp 字节数相同）。
- track 行两轮：同一探针、同一插入操作（头部插入 id 41），仅 track 表达式与勾选框绑定方式不同。
- NgOptimizedImage 行：渲染属性探针与报错探针都跑在优化后页；优化前页 img 行作为对照留在模板里（清单 22-6）。

## npm test 结果

```text
RUN v4.1.12  D:/.../lab/ch22/perf-list-demo
Test Files  2 passed (2)
     Tests  8 passed (8)
```

- `perf-measure.spec.ts` 4 用例：OnPush 行 2（优化前/优化后各一轮无关移动读数）+ track 行 2（重排与乱序插入）。
- `image-timing-measure.spec.ts` 4 用例：NgOptimizedImage 渲染属性、缺固有尺寸报错形态、首屏/行内操作响应 2 轮。
- 断言不用 jest 系 toBeTrue/toBeFalse（vitest 无此 API）；spec 用 `node:fs` 写实测证据，`tsconfig.spec.json` types 含 `"node"`。
- 环境注记：vitest 偶发「Failed to start forks worker」启动超时（本轮会话内出现 2 次），重跑即过，属环境负载问题，与工程代码无关。
