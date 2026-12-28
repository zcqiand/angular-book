# linked-list —— linkedSignal 筛选重置 + toSignal 桥接验证工程

第 10 章配套实测工程（随书仓 `lab/ch10/linked-list/`）。列表数据由 `MockDataService` 的 Observable（`of(...).pipe(delay(300))`）模拟异步到达，`toSignal` 桥接为信号后经 `filtered` 派生筛选结果，`selected` 用 `linkedSignal` 声明「源变即重置」。

## 运行

```bash
npm install
npm start        # 开发服务器
npm run build    # 生产构建
npm test         # vitest 单测（含行为矩阵四步与订阅生命周期核对）
```

## 文件清单

```
src/app/
├── item-list/
│   ├── item-list.ts           # 筛选列表页组件（keyword/items/filtered/selected）
│   ├── item-list.html         # #input + input.value 模板事件口径（第 6 章）
│   └── item-list.spec.ts
├── mock-data.service.ts       # Observable 数据源（约 300ms 延迟，4 条条目）
├── app.ts                     # 页面装配
├── app.html
└── app.config.ts              # zoneless（依赖清单不含 zone.js）
```

依赖：`@angular/core ^22.2.0`、`rxjs ^7.8.0`（version-lock 口径）。

## 筛选重置行为矩阵实测（正文 10.7 节四步）

运行环境：Node v24.15.0 / @angular/core 22.3.2（zoneless 默认）/ rxjs 7.8.2 / vitest 4.1.12。实测落在 `item-list.spec.ts` 的「筛选重置行为矩阵」用例，下表即其断言实录。

| 步骤 | 操作 | 列表 | 面板（selected） | 断言结果 |
| --- | --- | --- | --- | --- |
| ① | 打开页面，keyword 空 | 4 条 | 结果第一项「光学镜头」（计算式初值） | `filtered().length === 4`，`selected()?.label === '光学镜头'` |
| ② | 点「显微镜载台」 | 4 条（不变） | 随 set 切换为「显微镜载台（15 分）」 | `selected()?.label === '显微镜载台'`，模板文本出现「当前选中：显微镜载台（15 分）」 |
| ③ | keyword 键入「光学」 | 收窄 2 条（光学镜头、光学标尺） | 自动回「光学镜头」，不残留第②步旧选中 | `selected()?.label === '光学镜头'`，模板不再含「显微镜载台（15 分）」 |
| ④ | 清空 keyword | 恢复 4 条 | 仍为「光学镜头」 | `filtered().length === 4`，`selected()?.label === '光学镜头'` |

第②、④步中 selected 的写入只来自 `pick()` 的 `selected.set(item)`；第③步的重置全部来自计算式（`filtered()` 源变触发），事件处理里没有任何针对 selected 的补偿代码——模板事件只有 `(input)="keyword.set(input.value)"` 与 `(click)="pick(row)"` 两条（另有用例实证输入框事件口径）。

## toSignal 数据到达前后信号值实录（正文 10.7 节第 1 步）

```text
t=0ms    items() = []                                  （initialValue 指定的初值）
t=100ms  items() = []                                  （300ms 延迟未到）
t=350ms  items() = [光学镜头, 离心转子, 显微镜载台, 光学标尺]   （4 条，约 300ms 延迟到达）
```

数据到达前页面按空数组渲染，`selected` 为 null、面板隐藏，无须任何可空判断代码。

## 订阅生命周期核对（正文 10.7 节第 2 步）

- **无手工退订**：`src/` 全目录检索 `unsubscribe / takeUntil / takeUntilDestroyed` 均为 0 命中，桥接代码不出现任何手工退订写法。
- **随组件销毁自动取消（行为实证）**：在 300ms 延迟窗口内 `fixture.destroy()`（模拟离开页面），再等 400ms 让数据「本应到达」——`items()` 仍为 `[]`，投递没有发生，即订阅已随组件销毁自动取消。

## linkedSignal source/computation 显式形态实测（练习 1，清单 10-3）

形态按清单 10-3 原样落在 `item-list.spec.ts` 的镜像宿主 `KeepSelectedList`（`source: this.filtered` + `computation` 内 `previous?.value?.id`），可编译可运行，两分支行为：

| 分支 | 操作 | 实测结果 |
| --- | --- | --- |
| 保留（previous 命中） | pick「离心转子」→ keyword 改「转」 | 「离心转子」仍在结果中 → 保留，`selected()?.label === '离心转子'` |
| 回退（previous 未命中） | pick「离心转子」→ keyword 改「标尺」 | 结果仅「光学标尺」→ 回退第一项，`selected()?.label === '光学标尺'` |
| 空结果 | keyword 改为无匹配词 | `selected()` 回退为 null，面板隐藏，列表显示「没有匹配的条目」 |

### 类型推断注意（实测发现）

清单 10-3 原样形态（computation 无显式标注）在 Angular 22.3.2 下可编译，但 `selected` 的元素类型被 TS 推断为 `{}`（computation 返回类型与 `previous.value` 类型循环推断，TS 放弃），随后读 `selected()?.label` 报 TS2339。给 computation 参数加显式返回类型标注 `computation: (rows, previous): Item | null => ...` 后恢复 `Signal<Item | null>`，计算式本体一字未动。读者照抄清单 10-3 后若读值报类型错，补这一个标注即可。

## 练习 1 原步骤实录（含一处与正文表述的出入）

正文练习 1 的字面步骤「pick 离心转子 → keyword 空→『光学』→空，确认『离心转子』仍在结果中时被保留」实测序列：

```text
pick 离心转子        selected = 离心转子
keyword → 「光学」   selected = 光学镜头   ← 离心转子不在结果中，此步已回退
keyword → 「」       selected = 光学镜头   ← previous（光学镜头）仍在结果中，被保留的是它
keyword → 「标尺」   selected = 光学标尺   ← 光学镜头不在结果中，回退
```

即：改回空 keyword 时被保留的是「光学镜头」，不是「离心转子」——「离心转子」在「光学」那一步就不在结果里、已经回退。保留分支只在 keyword 改动后上次选中仍在新结果里时发生（见上表「转」一步）。

## 对照备忘（练习 2 口径）

若 `selected` 换成普通 signal（删掉计算式），第③步键入「光学」后面板仍显示「显微镜载台」——它已不在结果列表里，即 10.2 节描述的残留现象；`linkedSignal` 版在源变瞬间由计算式覆盖为「光学镜头」。
