// Vehicle相关类型定义

export interface Vehicle {
  id: string;
  brand: string;
  name: string;
  type: string;
  subtitle?: string;
  main_image?: string;
  image_urls: string[];
  video_urls: string[];
  description?: string;
  price_range?: string;
  motor_power?: number;
  battery_capacity?: number;
  range?: number;
  weight?: number;
  dimensions?: string;
  release_year?: number;
  category: string;
  tags: string[];
  status: string;
  audit_status: string;
  publish_status: string;
  published_at?: string;
  view_count: number;
  share_count: number;
  like_count: number;
  comment_count: number;
  favorite_count: number;
  sort_order: number;
  is_top: boolean;
  is_recommended: boolean;
  recommend_start_time?: string;
  recommend_end_time?: string;
  audit_reason?: string;
  auditor?: string;
  audited_at?: string;
  creator?: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
}

export interface VehicleListItem {
  id: string;
  brand: string;
  name: string;
  type: string;
  subtitle?: string;
  main_image?: string;
  price_range?: string;
  motor_power?: number;
  battery_capacity?: number;
  range?: number;
  category: string;
  status: string;
  publish_status: string;
  view_count: number;
  like_count: number;
  is_top: boolean;
  is_recommended: boolean;
  sort_order: number;
  published_at?: string;
  created_at: string;
}

export interface VehicleCreate {
  brand: string;
  name: string;
  type: string;
  subtitle?: string;
  main_image?: string;
  image_urls?: string[];
  video_urls?: string[];
  description?: string;
  price_range?: string;
  motor_power?: number;
  battery_capacity?: number;
  range?: number;
  weight?: number;
  dimensions?: string;
  release_year?: number;
  category: string;
  tags?: string[];
  creator?: string;
}

export interface VehicleUpdate {
  brand?: string;
  name?: string;
  type?: string;
  subtitle?: string;
  main_image?: string;
  image_urls?: string[];
  video_urls?: string[];
  description?: string;
  price_range?: string;
  motor_power?: number;
  battery_capacity?: number;
  range?: number;
  weight?: number;
  dimensions?: string;
  release_year?: number;
  category?: string;
  tags?: string[];
  sort_order?: number;
  is_top?: boolean;
  is_recommended?: boolean;
  recommend_start_time?: string;
  recommend_end_time?: string;
}

export interface VehicleSearchParams {
  keyword?: string;
  brand?: string;
  type?: string;
  category?: string;
  status?: string;
  publish_status?: string;
  is_top?: boolean;
  is_recommended?: boolean;
  price_min?: number;
  price_max?: number;
  skip?: number;
  limit?: number;
  order_by?: string;
  order_desc?: boolean;
}

export interface VehicleStats {
  view_count: number;
  share_count: number;
  like_count: number;
  comment_count: number;
  favorite_count: number;
}

export interface ListResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}