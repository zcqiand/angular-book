// 与清单 21-1 的唯一差别在切换方式：mergeMap 不退订上一个内部请求
mergeMap((q) => this.http.get<SearchResult[]>('/api/search', { params: { q } })),