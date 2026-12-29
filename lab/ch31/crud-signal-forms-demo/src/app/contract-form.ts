import { Component, signal } from "@angular/core";
import { FormField, FormRoot, form, required, maxLength } from "@angular/forms/signals";

export interface ContractBody {
  contractCode: string;
  clientUnit: string;
  projectName: string;
  projectLocation: string;
  constructionUnit: string;
  inspectionSpecialtyCode: string;
  buildingUnit: string;
  supervisorUnit: string;
  inspectionPerson: string;
  inspectionPhone: string;
  witnessUnit: string;
  witness: string;
  witnessPhone: string;
  contactPerson: string;
  contactPhone: string;
  entrustedDate: string;
  status: "active" | "archived";
}

@Component({
  selector: "app-contract-form",
  imports: [FormField, FormRoot],
  templateUrl: "./contract-form.html",
})
export class ContractFormComponent {
  readonly model = signal<ContractBody>({
    contractCode: "",
    clientUnit: "",
    projectName: "",
    projectLocation: "",
    constructionUnit: "",
    inspectionSpecialtyCode: "",
    buildingUnit: "",
    supervisorUnit: "",
    inspectionPerson: "",
    inspectionPhone: "",
    witnessUnit: "",
    witness: "",
    witnessPhone: "",
    contactPerson: "",
    contactPhone: "",
    entrustedDate: "",
    status: "active",
  });

  readonly contractForm = form(this.model, (schemaPath) => {
    required(schemaPath.contractCode, { message: "合同编号必填" });
    required(schemaPath.clientUnit, { message: "委托单位必填" });
    required(schemaPath.projectName, { message: "项目名称必填" });
    required(schemaPath.constructionUnit, { message: "施工单位必填" });
    required(schemaPath.witnessUnit, { message: "见证单位必填" });
    required(schemaPath.witness, { message: "见证人必填" });
    maxLength(schemaPath.contractCode, 32, { message: "合同编号最多 32 个字符" });
  });
}
