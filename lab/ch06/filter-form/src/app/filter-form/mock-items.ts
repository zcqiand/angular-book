export interface MockItem {
  id: number;
  name: string;
  category: string;
}

export const MOCK_ITEMS: MockItem[] = [
  { id: 1, name: '光谱仪 A', category: '光学' },
  { id: 2, name: '离心机 B', category: '离心' },
  { id: 3, name: '显微镜 C', category: '显微' },
  { id: 4, name: '光度计 D', category: '光学' },
  { id: 5, name: '均质机 E', category: '离心' },
];
