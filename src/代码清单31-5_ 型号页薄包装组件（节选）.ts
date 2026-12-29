// ModelsPage — 薄 wrapper（react src/pages/ModelsPage.tsx 1:1 转写）。
// M04.F06 型号维护 — CategoryDictList endpoint=/models（saas 菜单 m-models）。
// ……（移植说明注释略）……
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { CategoryDictListComponent } from "../features/dicts/category-dict-list";

@Component({
  selector: "app-models-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CategoryDictListComponent],
  template: `
    <app-category-dict-list
      endpoint="/models"
      title="型号维护"
      dataFn="M04.F06.I01"
      createDataFn="M04.F06.I02"
      editDataFn="M04.F06.I03"
      deleteDataFn="M04.F06.I04"
    />
  `,
})
export class ModelsPageComponent {}