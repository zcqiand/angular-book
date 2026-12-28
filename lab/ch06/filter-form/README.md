# filter-form（第 6 章验证工程）

事件处理与模板表单基础：ngModel 双向绑定、(ngSubmit) 提交守卫、必填提示、下拉即时过滤与重置，对应第 6 章清单 6-7..6-9 与 6.7 节四步验收。

## 清单对应

| 文件 | 清单 |
| --- | --- |
| `src/app/filter-form/mock-items.ts` | 清单 6-7 设备数据（5 条 × 3 类别） |
| `src/app/filter-form/filter-form.ts` | 清单 6-8 筛选表单组件（逐字转录） |
| `src/app/filter-form/filter-form.html` | 清单 6-9 筛选表单模板（逐字转录） |
| `src/app/app.ts` / `app.html` | 6.7 节布局：imports 引入 FilterForm，`<app-filter-form />` 摆放 |
| `src/app/filter-form/filter-form.spec.ts` | 四步验收 + 实测清单核验 spec 回执件 |

## 版本口径

Angular `^22.2.0`（实测解析 22.3.4）/ `@angular/forms` `^22.2.0`（本工程新增依赖，ch01-ch05 未用到）/ TypeScript `~6.0.0` / vitest `^4.0.8`（`@angular/build:unit-test`，实测解析 4.1.12）/ Node 24 / zoneless 新项目默认（依赖无 zone.js）。

## 运行步骤

```bash
npm install
npm start          # http://localhost:4200/（若被占用 CLI 自动换端口）
npm run build      # AOT 构建核验
npm test           # vitest 11 项
npm test -- --include src/app/filter-form/filter-form.spec.ts   # 范围限定（实测 exit 0）
```

## 命令回执（2026-12-28 实测）

| 命令 | 结果 | 回执 |
| --- | --- | --- |
| `npx ng build` | exit 0（181.13 kB 初始包） | `_work/build-02.log` / `_work/build-03.log` |
| `npm test` | 11/11 通过，exit 0 | `_work/test-04.log` / `_work/test-final.log` |
| `npm test -- --include src/app/filter-form/filter-form.spec.ts` | exit 0（范围限定生效） | `_work/test-scoped.log` |

## 6.7 节四步验收结果（spec 实测，全部通过）

1. **不填关键字提交** → 提示「请输入关键字后再提交」出现，列表保持初始 5 条：通过。
2. **填入「光度计」提交** → 列表只剩 1 条（光度计 D）：通过；`[(ngModel)]` 回读 `filters.keyword === '光度计'`。
3. **下拉切「光学」** → 类别过滤即时生效（不提交，2 条：光谱仪 A + 光度计 D）：通过。
4. **点击重置** → 输入框清空、提示消失、列表回到全部 5 条、`submitted` 复位 false：通过。

补充实测口径（正文 4 步之外，供勘误池参考）：

- 无效提交走守卫 `return`，不触发 `applyFilters`：若上一次提交已过滤，列表**保持上一次结果**而非回退 5 条（「列表保持初始 5 条」仅在 fresh 页面成立）。
- 快筛按钮只读 `keywordInput.value` 按名称过滤、不经表单校验、不碰类别条件；但输入框本身的 `[(ngModel)]` 仍会把键入值同步进 `filters.keyword`。

## 实测清单差异点（正文修复走编排层，本工程禁改正文）

1. **resetForm vs reset（清单 6-8 `resetForm()` 口径成立）**：`NgForm.resetForm()` 值清空（控制值归 **null**）、控制复位 pristine/untouched、**`submitted` 归 false**；`NgForm.reset()` 值清空、控制复位，但 **`submitted` 保持 true**。两者都有 API，正文选 `resetForm()` 正确（组件还显式复位 `filters`/`submitted` 兜底）。
2. **缺 name 报错形态（实测清单 3）**：`ng build` **不报错**（exit 0）；报错在**运行期**，组件创建时抛 `NG01352: If ngModel is used within a form tag, either the name attribute must be set or the form control must be defined as 'standalone' in ngModelOptions.`（报错原文见 `_work/exp-noname-test2.log` 实测；「官方文档口径」成立，但报错是运行期非编译期）。
3. **select 同标签 `[(ngModel)]` + `(ngModelChange)`（实测清单 5）**：**编译期不报错**（build exit 0），并非「重复绑定报错」。但运行期实测发现真实差异：`form.resetForm()` 复位所有控件时会把 null 经 `ngModelChange` 回灌——select 若挂 `(ngModelChange)="onCategoryChange()"`，重置瞬间会以 `filters.keyword === null` 进入 `applyFilters`，抛 `TypeError: Cannot read properties of null (reading 'trim')`（uncaught ×4，见 `_work/exp-dup-probe-test.log`）。正文「换用原生 `(change)`」的**结论成立且被运行期证据加强**（原生 change 不受 resetForm 回灌影响），但「编译期报错」理由需改。
4. **测试基建口径（实测清单 7）**：vitest 经 `@angular/build:unit-test` 承载，范围限定命令为 `npm test -- --include <spec 路径>`（builder 原生支持 `--include` glob，实测 exit 0）。

> 实验说明：差异点 2/3 均为「临时改文件 → 实测捕获 → 逐字还原」的 A/B 实验，还原后 diff 干净、build/test 复跑全绿（`_work/build-03.log` / `_work/test-final.log`）。
