# search-box（第 5 章验证工程）

input() / output() / model() 三条链路的父子联动搜索框，对应第 5 章清单 5-5..5-8 与 5.6 节三步演示。

## 清单对应

| 文件 | 清单 |
| --- | --- |
| `src/app/search-box/search-box.ts` | 清单 5-5 搜索框子组件 |
| `src/app/search-box/search-box.html` | 清单 5-6 子组件模板 |
| `src/app/app.ts` | 清单 5-7 父组件 |
| `src/app/app.html` | 清单 5-8 父组件模板（单向输入、双向绑定、事件回传同行） |
| `src/app/snippets.spec.ts` | 清单 5-1..5-4 讲解片段编译核验件 |
| `src/app/search-box.spec.ts` | 三步演示 spec 回执件 |

## 版本口径（version-lock.json）

Angular `^22.2.0`（实测解析 22.3.4）/ TypeScript `~6.0.0` / vitest `^4.0.8`（@angular/build:unit-test）/ Node 24 / zoneless 新项目默认（依赖无 zone.js）。

## 运行步骤

```bash
npm install
npm start          # http://localhost:4201/（若 4200 被占用 CLI 会自动换端口）
npm run build      # AOT 构建核验
npm test           # vitest 7 项
```

## 命令回执（2026-12-28 实测）

| 命令 | 结果 | 回执 |
| --- | --- | --- |
| `npm run build` | exit 0 | receipts-ch005/01 |
| `npm test` | 7/7 通过，exit 0（Vitest 口径，测试体系第 23 章展开） | receipts-ch005/02 |
| `node _work/verify-render.mjs`（Chrome headless CDP） | 5/5 通过，exit 0 | receipts-ch005/03 |
| 编译实验 A/B（input.required 必填报错） | A 报 NG8008 / B 报 TS2532，还原后 build exit 0 | receipts-ch005/04 |

## 5.6 节三步演示结果

1. **键入 → value 模型同步回父组件 keyword**：通过（spec 实测 app.keyword() === 键入值；浏览器侧键入回显一致）。
2. **点击候选 → picked 事件回传**：通过（spec 捕获 onPick 收到 `{ id: 2, label: '离心机' }`；浏览器侧 CDP 实测父组件 console.log 输出「离心机」）。
3. **两侧关键字一致**：通过（spec 实测父 keyword === 子 value === 输入框值）。

附带：computed 派生过滤关键字跟随输入（清单 5-2 写法）实测通过。

## input.required 编译期必填报错实验（留报错原文，实验后已还原）

- **实验 A（正文 5.8 口径）**：暂时删除父组件模板 `[keyword]="keyword()"` 一行 → `npm run build` 失败，报错原文：
  `NG8008: Required input 'keyword' from component SearchBox must be specified.`
  正文口径成立：漏传必填输入在编译期被拦下。
- **实验 B（删 required）**：暂时把 `input.required<string>()` 改为 `input<string>()`（[keyword] 绑定恢复在位）→ build 仍失败，但报错变为类型收窄错：
  `TS2532: Object is possibly 'undefined'.`（指向清单 5-2 的 `computed(() => this.keyword().toLowerCase())`）
  实测结论：required 是「未绑定报 NG8008」的来源；去掉 required 后不报必填错，只报 string|undefined 的类型错。
- 两件实验后均从备份逐字还原（diff 干净），还原后 `npm run build` exit 0。

## 偏差清单（lab 与正文清单不一致项，禁改正文）

1. 清单 5-5..5-8 四文件逐字转录，无改动；实验期间的临时改动均已还原。
2. 父组件 keyword 不渲染进 DOM（清单 5-8 模板仅含搜索框标签），「两侧一致」的父侧核对由 spec 回执承载，浏览器侧只验 DOM 可观测面。
3. 核验件（snippets.spec.ts）为任务卡要求的「清单 5-1..5-4 编译合法性核验」落在 spec，不参与 5.6 节工程结构。

> 核验件与临时脚本在 `_work/`（不入库）：verify-render.mjs（CDP 渲染核验）、实验 A/B 备份件。
