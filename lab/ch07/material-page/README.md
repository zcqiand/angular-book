# material-page（第 7 章验证工程）

样式方案工程：Angular Material 主题接入（mat.theme 单 mixin）+ 导航栏/信息卡/数据表格三组件 + CDK 虚拟滚动原语，对应第 7 章清单 7-2..7-10 与 7.8 节三步验收。

## 清单对应

| 文件 | 清单 |
| --- | --- |
| `src/styles.scss` | 清单 7-2 全局主题（逐字转录） |
| `src/app/nav-bar/nav-bar.ts` + `.html` | 清单 7-3 / 7-4 导航栏（逐字转录） |
| `src/app/info-card/info-card.ts` + `.html` | 清单 7-5 / 7-6 信息卡（逐字转录） |
| `src/app/data-table/data-table.ts` + `.html` | 清单 7-7 / 7-8 数据表格（逐字转录） |
| `src/app/cdk-example/cdk-example.ts` + `.html` | 清单 7-9 / 7-10 虚拟滚动（ts 含 1 行差异，见偏差清单） |
| `src/app/app.ts` / `app.html` | 7.8 节布局：imports 引入 4 组件，按导航栏→卡片→表格→CDK 次序摆放 |
| `src/app/cdk-example/cdk-example.scss` | 7.6 节组件样式自掌承载件（视口 240px / 行高 48px，清单未含） |
| `src/app/material-page.spec.ts` | 7.8 节验收 spec 回执件（5 项） |
| `_work/verify-render.mjs` | Chrome headless CDP 浏览器实测脚本（6 项断言） |

## 版本口径

Angular `^22.2.0`（实测解析 22.3.4）/ `@angular/material` `^22.2.5`（实测解析 22.3.5）/ `@angular/cdk` `^22.2.5`（实测解析 22.3.5）/ TypeScript `~6.0.0` / vitest `^4.0.8`（实测解析 4.1.12）/ Node 24 / zoneless 新项目默认。**不依赖 `@angular/animations`**（v22 M3 主题下 ng add 路线已不注入动画 provider，实测见下）。

## 运行步骤

```bash
npm install
npm start          # http://localhost:4200/（若被占用 CLI 自动换端口）
npm run build      # AOT 构建核验
npm test           # vitest 5 项
node _work/verify-render.mjs   # 浏览器侧三步验收（先 npm run build）
```

## 命令回执（2026-12-28 实测）

| 命令 | 结果 | 回执 |
| --- | --- | --- |
| `npx ng build` | exit 0 | `_work/build-04.log`（最终口径） |
| `npm test` | 5/5 通过，exit 0 | `_work/test-03.log` |
| `node _work/verify-render.mjs`（Chrome headless CDP） | 6/6 通过，exit 0 | `_work/verify-render.json` / `.err` |
| 换色板 A/B（azure→rose，还原） | swap exit 0，`--mat-sys-primary` #005cbb→#ba005c，还原后 build exit 0 | `_work/exp-palette-build.log` |
| MatToolbar 组件类形态导入 A/B（还原） | build exit 0（模块/类两形态均可编译） | `_work/exp-classform-build.log` |
| ng add 探针（临时工程） | exit 0，生成值已归档 `_work/ng-add-styles.scss` / `ng-add-index.html` / `ng-add.log` | — |

## mat.theme 生成值实测（清单 7-2 口径，azure/Roboto/density 0）

- `--mat-sys-*` 自定义属性共生成 **160 个**（minified CSS 中 165 处引用），挂在 `html` 选择器上。
- `--mat-sys-primary: light-dark(#005cbb, #abc7ff)`（azure 主色，light/dark 双值）。
- 字体栈含 **Roboto**（typography: Roboto 生效）；density: 0 为默认密度（无负向缩放）。
- 换色板实验：`mat.$rose-palette` → `--mat-sys-primary: light-dark(#ba005c, #ffb1c5)`，全局样式一处改动即全组件变色（7.8 第 3 步验收通过）。

## 7.8 节三步验收结果

1. **页面主题面（浏览器侧计算样式实测，CDP 6/6）**：`--mat-sys-primary` token 生成（#005cbb）；信息卡阴影 `rgba(0,0,0,0.2) 0px 2px 1px -1px...` + 圆角 12px 由组件内置；表格表头 `font-weight: 500`、行分隔 `border-bottom-width: 1px`，3 行数据按列渲染。**实测差异：mat-toolbar `color="primary"` 在 M3 主题下不染色**，底色实测为 surface 色 `rgb(250, 249, 253)`（mat-primary 类在位但 M3 toolbar 主题不用主色底，详见偏差清单 2）。
2. **CDK 虚拟滚动 DOM 行数（元素计数核对）**：200 条数据，初始 DOM 行数 **10**（jsdom spec 与 Chrome 双实测一致；240px 视口 = 5 行可视 + 默认缓冲）；滚动到底后浏览器侧行数 **8**、末行 id=**200**——行数不随数据全量增长，滚动窗口按需替换。
3. **换色板重跑**：azure→rose 一处改动，`--mat-sys-primary` 随全局样式变化（#005cbb→#ba005c），还原后复跑全绿。

## ng add 路线 vs 手装路线差异（实测清单 5，证据归档 _work/ng-add-*）

1. **主题形态**：ng add 生成 `color: (primary: mat.$azure-palette, tertiary: mat.$blue-palette)` **双色板对象**；本稿清单 7-2 用 `color: mat.$azure-palette` **单色板形态**——两形态均编译通过且都生成 --mat-sys token（手装单色板路线合法，生成值同族 azure，主色一致 #005cbb）。
2. **配套改动**：ng add 另改 `index.html`（注入 Google Fonts Roboto 字体链接 + Material Symbols 链接）、styles.scss 追加 `html{height:100%}` 与 `body{color-scheme: light; background-color: var(--mat-sys-surface); color: var(--mat-sys-on-surface); font: var(--mat-sys-body-medium); margin: 0; height: 100%}`。**不注入 provideAnimationsAsync、不改 app.config**。
3. **手装路线影响**：无字体链接时 Roboto 仅是字体栈名（本机缺字体时回退系统字体，视觉面实测即受此影响），须自行补字体引入或接受回退。

## 偏差清单（lab 与正文不一致项，禁改正文）

1. **清单 7-9 无样式接线**：`cdk-example.ts` 的 `@Component` 未含 styleUrls/styles，但 7.6 节称「视口高度、行高与边框都由使用方在组件样式里定义」——实测补 `styleUrl: './cdk-example.scss'` 一行 + 新增 `cdk-example.scss` 才能兑现「组件样式自掌」。建议编排层在清单 7-9 补该行。
2. **`color="primary"` 不染 toolbar 底色（M3 实锤）**：7.5 节「color="primary" 让它使用主题主色」在 `mat.theme`（M3 token）主题下实测不成立——toolbar 底色为 surface 色 rgb(250,249,253)，mat-primary 类虽在位但 M3 组件不再按 color 属性染色（v22 M3 迁移口径：color 属性仅保留类名兼容）。主色 token 生成正常，卡片阴影/圆角、表头样式均随主题生效。
3. **jsdom 下虚拟滚动不能前进**：`ng test` 环境（jsdom，无 ResizeObserver/布局引擎）中 viewport 首帧 range=[0,10) 且 `measureScrollOffset()` 可读 9600，但渲染窗口不随 scrollTop 前进（contentSize 记账管线缺失）；行数封顶断言在 jsdom 成立，「滚动到底替换到尾部」由 `_work/verify-render.mjs` 真浏览器实测承载（首行 193、末行 200、8 行在 DOM）。
4. **依赖口径**：清单 7-1 仅装 material+cdk，实测该口径即可编译运行（无 animations provider 需求）；`@angular/animations` 在本工程为非必需（曾装后移除复跑全绿）。
5. SCSS 命名口径（实测清单 6）：本工程统一 `.scss`（styles.scss + cdk-example.scss），构建正常。
