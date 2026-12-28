# page-shell（第 4 章验证工程）

组装 4.2-4.5 节语法：3 个 standalone 子组件（header-bar / card-list / status-bar）经父组件 imports 汇成一个页面，对应第 4 章清单 4-4..4-8 与表 4-1 页面验收。

## 清单对应

| 文件 | 清单 |
| --- | --- |
| `src/app/header-bar/header-bar.ts` | 清单 4-4 顶栏组件 |
| `src/app/card-list/card-list.ts` | 清单 4-5 卡片列表组件 |
| `src/app/status-bar/status-bar.ts` | 清单 4-6 状态条组件 |
| `src/app/app.ts` | 清单 4-7 父组件（imports 导入 3 个子组件） |
| `src/app/app.html` | 清单 4-8 父组件模板（选择器标签摆放子组件） |
| `src/app/card-list/card-list.html` | 清单 4-3 同形控制流（正文预告：app-card 以真实标记替换） |
| `src/app/control-flow.spec.ts` | 清单 4-3 逐字形态核验件（含 CardStub） |
| `src/app/page.spec.ts` | 表 4-1 三项 + 禁用附验 spec 回执件 |

## 版本口径（version-lock.json）

Angular `^22.2.0`（实测解析 22.3.4）/ TypeScript `~6.0.0` / vitest `^4.0.8`（@angular/build:unit-test）/ Node 24 / zoneless 新项目默认（依赖无 zone.js）。

## 运行步骤

```bash
npm install
npm start          # http://localhost:4200/
npm run build      # AOT 构建核验
npm test           # vitest 6 项
```

## 命令回执（2026-12-28 实测）

| 命令 | 结果 | 回执 |
| --- | --- | --- |
| `npm run build` | exit 0（AOT 通过，含清单 4-3 控制流形态） | receipts-ch004/01 |
| `npm test` | 6/6 通过，exit 0 | receipts-ch004/02 |
| `node _work/verify-render.mjs`（Chrome headless CDP） | 6/6 通过，exit 0 | receipts-ch004/03 |

## 表 4-1 页面验收结果（真 Chrome headless 实测）

| 核对项 | 预期结果 | 实测 |
| --- | --- | --- |
| 顶栏 | 显示「实验室仪器预约」 | 通过（h1 实测一致） |
| 卡片列表 | 按顺序显示光谱仪 A、离心机 B、显微镜 C 共 3 张卡片 | 通过（cards 次序实测一致） |
| 状态条 | 显示「3 台设备在线」 | 通过（实测一致） |

附验：点击刷新按钮后按钮进入禁用态——通过。**zoneless 默认下事件绑定驱动视图更新实测确认**：依赖无 zone.js，真浏览器内 `(click)` 事件改普通字段 `saving` 后视图随禁用态更新（CDP 轮询实测 disabled=true）。

版本敏感核验（清单 4-3）：@if/@else 嵌套 @for/@empty 形态在 v22 模板编译下合法——AOT build 通过 + control-flow.spec.ts 逐字形态 2 项通过。

## zoneless 实测注记（spec 侧观察）

zoneless TestBed 下对已渲染视图做**纯字段变更**后 `detectChanges()` 未重求值 @if（普通字段非信号，不驱动变更检测）；事件绑定驱动更新以真实浏览器回执为准。该行为与第 4 章口径一致：事件绑定负责修改状态并触发视图更新。

## 偏差清单（lab 与正文清单不一致项，禁改正文）

1. **清单 4-7**：正文 `readonly saving = false;` 与同清单 `this.saving = true;` 冲突，TypeScript 报 TS2540 只读赋值错误。lab 内去掉 `readonly`（其余逐字一致）。建议正文勘误：`saving = false;`。
2. **card-list.html**：清单 4-3 的 `<app-card [data]="card" />` 在 4.6 节工程内无 app-card 组件（正文预告「4.6 节的组合页面会用真实组件替换它」），lab 以真实标记 `<div class="card">{{ card.name }}</div>` 替换，控制流形态（@if/@else/@for/@empty 嵌套）与清单 4-3 逐字同形。
3. **样式文件**：清单 4-4..4-6 均未含 styleUrl（样式体系第 7 章展开），各组件 .css 文件按文件清单落盘但暂未接线，页面外观由 `src/styles.css` 全局承载。
4. **父组件文件**：清单 4-7/4-8 的载体文件名（app.ts/app.html）与第 3 章 ng generate 口径一致，未偏离。

> 核验件与临时脚本在 `_work/`（不入库）：verify-render.mjs（CDP 渲染核验）。
