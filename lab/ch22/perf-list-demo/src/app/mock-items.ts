export interface LabItem {
  id: number;
  title: string;
  status: 'ready' | 'testing' | 'queued';
  done: boolean;
}

// 40 行实验项清单：id 1-40，状态三档循环，done 初始全 false（README 素材口径同源）
export const MOCK_ITEMS: LabItem[] = Array.from({ length: 40 }, (_, i) => {
  const statuses: LabItem['status'][] = ['ready', 'testing', 'queued'];
  const id = i + 1;
  return {
    id,
    title: `实验项 ${id}`,
    status: statuses[i % 3],
    done: false,
  };
});
