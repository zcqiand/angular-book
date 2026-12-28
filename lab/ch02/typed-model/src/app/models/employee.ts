import { Department } from './department';

export interface Employee {
  id: number;
  name: string;
  // department 标注为可空，严格模式要求使用前先收窄
  department: Department | null;
}
