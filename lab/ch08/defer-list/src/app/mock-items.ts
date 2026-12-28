export interface MockItem {
  id: number;
  name: string;
  category: string;
}

// 18 条实验室设备数据：列表足够长，图表区落在首屏以下（@defer 的 on viewport 才有触发场景）
export const MOCK_ITEMS: MockItem[] = [
  { id: 1, name: '光谱仪 A', category: '光学' },
  { id: 2, name: '离心机 B', category: '离心' },
  { id: 3, name: '显微镜 C', category: '显微' },
  { id: 4, name: '光度计 D', category: '光学' },
  { id: 5, name: '均质机 E', category: '离心' },
  { id: 6, name: '切片机 F', category: '显微' },
  { id: 7, name: '干涉仪 G', category: '光学' },
  { id: 8, name: '振荡器 H', category: '离心' },
  { id: 9, name: '测微仪 I', category: '显微' },
  { id: 10, name: '棱镜台 J', category: '光学' },
  { id: 11, name: '冷冻离心机 K', category: '离心' },
  { id: 12, name: '体视镜 L', category: '显微' },
  { id: 13, name: '单色仪 M', category: '光学' },
  { id: 14, name: '超声破碎仪 N', category: '离心' },
  { id: 15, name: '金相镜 O', category: '显微' },
  { id: 16, name: '折射仪 P', category: '光学' },
  { id: 17, name: '高速离心机 Q', category: '离心' },
  { id: 18, name: '荧光镜 R', category: '显微' },
];
