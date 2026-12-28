# signal-counter —— signal / computed / effect 三原语验证工程

第 9 章配套实测工程（随书仓 `lab/ch09/signal-counter/`）。页面挂两个计数组件对照：改造前的 `counter-legacy`（状态散在普通字段、派生靠模板方法现算）与改造后的 `counter-signal`（signal / computed / effect 三原语分工）。

## 运行

```bash
npm install
npm start        # 开发服务器
npm run build    # 生产构建
npm test         # vitest 单测（含四步验收与陷阱复现）
```

## 文件清单

```
src/app/
├── counter-legacy/
│   ├── counter-legacy.ts      # 改造前：普通字段 + getDouble/getTotalScore 模板方法
│   ├── counter-legacy.html
│   └── counter-legacy.spec.ts
├── counter-signal/
│   ├── counter-signal.ts      # 改造后：count/double/items/totalScore 四信号 + effect 写 localStorage
│   ├── counter-signal.html
│   └── counter-signal.spec.ts
├── app.ts                     # 页面装配：两组件同页
├── app.html
└── app.config.ts              # zoneless（依赖清单不含 zone.js）
```

`Round` 接口与初始 3 轮数据（12/9/15 分，合计 36）在两版组件中完全一致。

## 三处浪费：改造前后对照

| 浪费 | 改造前（counter-legacy） | 改造后（counter-signal） |
| --- | --- | --- |
| 状态散落 | `count`、`items` 为普通字段，写入无记录 | 收进可写信号 `count = signal(0)`、`items = signal<Round[]>(...)`，写走 `set`/`update` |
| 派生重复计算 | `getDouble()`、`getTotalScore()` 写在模板绑定里，每次变更检查都现算 | `double`、`totalScore` 两个 `computed`，惰性重算并缓存 |
| 变更粒度粗 | 框架缺「谁依赖它」的直接依据，按策略查更大范围 | 依赖由信号图追踪，检查跟随触发源 |

## 四步验收实测（正文 9.8 节）

运行环境：Node v24.15.0 / @angular/core 22.3.2（zoneless 默认）/ vitest 4.1.12。验收以 `npm test` 中对应用例落盘，下述结果即其断言。

1. **legacy 页连点 5 次**：spy 在 `getDouble` 与 `getTotalScore` 上，每次点击后的变更检查两方法各被调用 1 次——5 次点击各调用 5 次，倍数现算为 10。
2. **signal 页同样连点 5 次**：派生值随 `count` 变化逐次更新（0→2→4→…→10），另有 computed 缓存实证用例：首读触发计算（runs=1），重复读取不重算（runs 仍为 1），`count.set(5)` 后才第二次重算并得到 10。
3. **重置 + 刷新核对 localStorage**：连点 3 次后 `last-count === '3'`；点「重置」后界面计数 0，`localStorage.getItem('last-count') === '0'`，与界面一致。另有一个用例实证 effect 随组件销毁自动清理：销毁后 `count.set(99)` 不再写 localStorage。
4. **陷阱复现日志**：见下节。

## effect 异步读取陷阱实测日志（清单 9-5 形态）

按正文练习 2 口径临时复现（形态挂内联宿主组件，`counter-signal.ts` 源码不含该段）：effect 同步执行体零读取，`count()` 只出现在 `setTimeout` 回调里。

控制台输出（vitest 运行捕获原文，全程仅此 1 条）：

```text
count 变为 0
```

行为链：effect 首次执行只调度了一个 setTimeout（同步体没有读取任何信号，追踪名单为空）→ 连点 5 次「加 1」（count 从 0 到 5，断言确认）→ effect 不再重跑，控制台仍是启动时那 1 条日志，停在调度时刻附近的旧值 `0`。表面上日志代码在响应 count，实际它只执行了一次。

## untracked 对照实测日志（清单 9-6 形态）

按正文练习 3 口径：`limit = signal(100)` 与 untracked 写法挂内联宿主组件。

| 动作 | effect 重跑次数 | 控制台输出 |
| --- | --- | --- |
| 启动（首轮执行） | 1 | （无，count=0 未过阈值 100） |
| `limit.set(50)` | 仍为 1（**未重跑**，limit 不在追踪名单） | （无） |
| `count.set(51)`（点过阈值） | 2（count 变化触发重跑） | `超过阈值 50` |

控制台输出（vitest 运行捕获原文）：

```text
超过阈值 50
```

对照结论：limit 的改动既不重跑 effect 也不产生日志；count 的变化触发重跑并带出当时读到的阈值。untracked 不修补清单 9-5 的缺口——异步读取本来就追踪不上，读取移回同步执行体才是唯一正路。

## zoneless 环境说明

依赖清单（package.json）不含 `zone.js`，`app.config.ts` 无须任何 provider，即 Angular v22.x zoneless 新项目默认。本章 9.2 节关于 zoneless 粒度的表述与本工程运行环境一致，机制细节在第 12 章展开。

## 对照实验备忘（练习 4）

把 `double` 的 computed 写法临时替换为模板方法调用：行为差异是每次变更检查都重新乘一遍（与 legacy 页同型），而 computed 版只在 `count` 变化那一次重算、其余读取走缓存；恢复 computed 后差异消失。
