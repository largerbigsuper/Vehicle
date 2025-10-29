

export interface SearchResult {
  id: string;
  type: 'news' | 'secondhand' | 'model' | 'modification' | 'maintenance';
  title: string;
  summary: string;
  source: string;
  time: string;
  image: string;
  url: string;
}

export type FilterType = 'all' | 'news' | 'secondhand' | 'models' | 'modification' | 'maintenance';
export type SortType = 'relevance' | 'time-desc' | 'time-asc' | 'popularity';

