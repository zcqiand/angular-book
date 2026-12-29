// 参数界面模型注册表（M03.F03）。满版 12 槽：default + 11 具体卡（cement 双卡 /
// concrete 双卡 / welding 双卡 / rebar-mech / particle / soil 双卡）。
// 移植自 lab-management-system-react/src/features/data-entry/models/registry.ts
//（REQ-2026-031 L-T3③；resolve 未命中回退 default 语义 1:1）。
// ……（import 与组件类型别名略）……
export const MODEL_REGISTRY: Record<string, ParamModelComponent> = {
  default: DefaultParamCardComponent,
  "concrete-compress": ConcreteCompressCardComponent,
  "concrete-permeability": ConcretePermeabilityCardComponent,
  "cement-compress": CementCompressCardComponent,
  "cement-flexural": CementFlexuralCardComponent,
  "rebar-welding-tensile": RebarWeldingTensileCardComponent,
  "rebar-welding-bend": RebarWeldingBendCardComponent,
  "rebar-mech-numeric": RebarMechNumericCardComponent,
  "particle-gradation": ParticleGradationCardComponent,
  "soil-compaction": SoilCompactionCardComponent,
  "soil-compaction-degree": SoilCompactionDegreeCardComponent,
};

export function resolveParamInterfaceModel(key?: string): ParamModelComponent {
  return (key && MODEL_REGISTRY[key]) || DefaultParamCardComponent;
}