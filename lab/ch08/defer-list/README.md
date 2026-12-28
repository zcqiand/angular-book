# defer-list — 第 8 章延迟加载验证工程

正文第 8 章（控制流与延迟加载）8.9 节的独立验证工程。本 README 记录两形态构建体积对比的原始数据与采集命令输出原文、四步验收记录、@defer 触发条件与 prefetch on idle 实测、track row.id vs $index 复用行为实测。

## 文件布局

```
defer-list/
├── src/app/
│   ├── list-page/          列表页组件（清单 8-5 / 8-6）
│   │   ├── list-page.ts
│   │   ├── list-page.html          正式模板：@defer (on viewport) 形态
│   │   ├── list-page.nodefer.html  改造前形态：图表区不包 @defer（仅用于对比构建）
│   │   ├── list-page.prefetch.html prefetch on idle 变体（仅用于 prefetch 实测构建）
│   │   ├── list-page.spec.ts      四步验收的可执行断言（jsdom + IntersectionObserver 桩）
│   │   └── track-reuse.spec.ts    track row.id vs $index 复用行为对比
│   ├── chart-panel/        图表组件（清单 8-7），纯 HTML 柱状条，不引图表库
│   ├── mock-items.ts       18 条设备数据（列表足够长，图表落在首屏以下）
│   ├── app.ts / app.html / app.config.ts
├── build-size-log.sh       构建体积采集脚本（清单 8-8）
├── angular.json / tsconfig*.json / package.json
└── README.md               本文件
```

## 运行方式

```bash
npm ci          # 安装依赖（vitest ^4.0.8 手装口径）
npm start       # 开发服务器，滚动到图表区验证 @defer 触发
npm test        # vitest（经 @angular/build:unit-test），5 用例
npm run build   # 生产构建（默认形态 = @defer 形态）
```

## 两种形态的构建切换

- 改造后（正式）：`list-page.html` 即清单 8-6 原文，直接 `npm run build`。
- 改造前：`cp src/app/list-page/list-page.nodefer.html src/app/list-page/list-page.html` 后 `npm run build`，构建完从本文件 8-6 清单或 git 恢复正式模板。
- 除图表区是否包进 @defer 外，两次构建其余配置完全一致（同一 angular.json、同一依赖版本）。

## 构建体积对比原始数据（2026-12-28 实测）

环境：Windows 11 / node v24.15.0 / @angular/build ^22.2.0（application builder，production，outputHashing=all）。

### 形态 A（改造前：图表区不包 @defer）

`npm run build` 输出原文：

```
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-V7PYFFEJ.js    | main          | 113.11 kB |                33.97 kB
styles-4L5WE5PP.css | styles        | 552 bytes |               552 bytes

                    | Initial total | 113.66 kB |                34.52 kB

Application bundle generation complete. [1.721 seconds]
```

`bash build-size-log.sh dist/defer-list/browser` 输出原文：

```
main-V7PYFFEJ.js	113106 bytes
```

### 形态 B（改造后：图表区包 @defer）

`npm run build` 输出原文：

```
Initial chunk files | Names         |  Raw size | Estimated transfer size
chunk-3JP5J5QN.js   | -             | 110.76 kB |                33.52 kB
main-FJBVQMIU.js    | main          |  15.49 kB |                 4.94 kB
styles-4L5WE5PP.css | styles        | 552 bytes |               552 bytes

                    | Initial total | 126.81 kB |                39.02 kB

Lazy chunk files    | Names         |  Raw size | Estimated transfer size
chunk-FNR3LA7O.js   | chart-panel   | 775 bytes |               775 bytes

Application bundle generation complete. [2.093 seconds]
```

`bash build-size-log.sh dist/defer-list/browser` 输出原文：

```
chunk-3JP5J5QN.js	110764 bytes
chunk-FNR3LA7O.js	775 bytes
main-FJBVQMIU.js	15489 bytes
```

（复跑构建产物哈希一致：main-FJBVQMIU / chunk-3JP5J5QN / chunk-FNR3LA7O，构建确定性可复核。）

### 表 8-2 口径的三行登记（原始大小）

| 口径 | 文件 | 原始大小 | 传输大小（构建器估算） |
| --- | --- | --- | --- |
| 改造前主包 | main-V7PYFFEJ.js | 113106 bytes | 33.97 kB |
| 改造后主包 | main-FJBVQMIU.js | 15489 bytes | 4.94 kB |
| 延迟块（chart-panel） | chunk-FNR3LA7O.js | 775 bytes | 775 bytes |

**口径注记（必读）**：改造后形态除主包外还有一个**同属首屏的共享初始 chunk** `chunk-3JP5J5QN.js`（110764 bytes，构建器未命名，内容为框架共享代码）。按 Initial total 口径：改造前 113.66 kB，改造后 126.81 kB——改造后首屏合计反而大 13.15 kB。因此「改造前主包与改造后主包之差 97.62 kB」**不能**解读为图表减负量：其中绝大部分是框架代码从单一 main 拆入共享 chunk 的位置迁移，不是首屏少下载的量。本工程图表区刻意不引图表库，真实延迟出去的只有 775 bytes。@defer 的减负收益要在图表库级别（数百 KB 起）才占主导，回填表 8-2 时建议把共享 chunk 一并注记。

## 四步验收记录（2026-12-28）

- 第 1 步：列表按序号渲染 18 行（`1. 光谱仪 A（光学）` … `18. 荧光镜 R（显微）`），状态徽标显示「就绪」——由 `list-page.spec.ts` 第 1 用例断言，通过。
- 第 2 步：未滚动时图表区显示占位文案「图表区待加载」，`app-chart-panel` 元素不存在，占位区已注册 IntersectionObserver 观察——第 2 用例断言，通过。
- 第 3 步：滚动到图表位置（测试中以 IntersectionObserver 桩触发 viewport 回调），图表块加载，渲染 3 根柱状条（光学 42 / 离心 28 / 显微 19），占位文案消失，@loading (minimum 200ms) 至少停留 200ms——第 3 用例断言（等待 300ms 后断言），通过。
- 第 4 步：两种形态各执行一次 ng build（均 EXIT=0），build-size-log.sh 输出原文见上节。

浏览器人工复核口径（npm start 后）：打开页面 → 徽标「就绪」、列表 18 行 → 未滚动时图表区为占位文案 → 滚动到底 → 网络面板可见 chunk-FNR3LA7O.js 按需下载、3 根柱状条渲染。

## @defer 触发条件与 prefetch on idle 实测

- on viewport：由 `list-page.spec.ts` 第 2、3 用例实测——观察占位区 → isIntersecting=true → 加载渲染，全流程断言通过。
- prefetch on idle：以 `list-page.prefetch.html` 变体（`@defer (on viewport; prefetch on idle)`）构建，EXIT=0。产物证据（输出原文）：
  - 产物中无静态 `<link rel="prefetch">` 标签；预取为**运行时**实现：共享 chunk 内含空闲调度器 `wd=()=>(typeof requestIdleCallback<"u"?requestIdleCallback:e=>setTimeout(e)).bind(globalThis)`（requestIdleCallback 缺省时回退 setTimeout）。
  - 主包内延迟块导入点：`et=()=>[import("./chunk-PVQC5FH2.js").then(n=>n.ChartPanel)]`——空闲时段由 requestIdleCallback 预取该 chunk，滚动到位时直接渲染。
  - prefetch 变体与正式形态的构建差异：仅 prefetch 配置一项（Initial total 128.80 kB vs 126.81 kB，哈希不同属正常）。

## track row.id vs track $index 复用行为实测

`track-reuse.spec.ts`（3 行列表 A/B/C，中间插入 X(id=99)，DOM 节点以 data-origin 标记追踪身份），两项用例全部通过：

| 口径 | track row.id | track $index |
| --- | --- | --- |
| 插入后 DOM 节点计数 | 4（3 复用 + 1 新建） | 4（同为 3 复用 + 1 新建） |
| 原 B 的节点改显 | 仍为 B（不错位） | X（内容按位置错走） |
| 原 C 的节点改显 | 仍为 C | B |
| 尾节点 | 新建渲染 C | 新建渲染 C |

结论与正文 8.4 一致：两种身份键的视图复用开销相同，差异在数据-视图映射——有行内状态的动态列表用 $index 会发生状态错位。
