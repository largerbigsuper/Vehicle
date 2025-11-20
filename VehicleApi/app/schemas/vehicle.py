# 标准库
from typing import List, Optional
from datetime import datetime

# 第三方库
from pydantic import BaseModel, ConfigDict, Field

class VehicleBase(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    brand: str = Field(..., description="品牌名称")
    name: str = Field(..., description="车型名称")
    type: str = Field(..., description="车型类型")
    subtitle: Optional[str] = Field(None, description="车型副标题/卖点")
    main_image: Optional[str] = Field(None, description="主图URL")
    image_urls: Optional[List[str]] = Field(default_factory=list, description="图片URL列表")
    video_urls: Optional[List[str]] = Field(default_factory=list, description="视频URL列表")
    description: Optional[str] = Field(None, description="车型描述(富文本)")
    price_range: Optional[str] = Field(None, description="价格区间")
    motor_power: Optional[float] = Field(None, description="电机功率(W)")
    battery_capacity: Optional[float] = Field(None, description="电池容量(Ah)")
    range: Optional[int] = Field(None, description="续航里程(km)")
    weight: Optional[float] = Field(None, description="重量(kg)")
    dimensions: Optional[str] = Field(None, description="尺寸")
    release_year: Optional[int] = Field(None, description="发布年份")
    category: str = Field(..., description="分类")
    tags: Optional[List[str]] = Field(default_factory=list, description="标签列表")

class VehicleCreate(VehicleBase):
    """创建车型"""
    creator: Optional[str] = Field(None, description="创建者")

class VehicleUpdate(BaseModel):
    """更新车型"""
    model_config = ConfigDict(protected_namespaces=())
    
    brand: Optional[str] = Field(None, description="品牌名称")
    name: Optional[str] = Field(None, description="车型名称")
    type: Optional[str] = Field(None, description="车型类型")
    subtitle: Optional[str] = Field(None, description="车型副标题/卖点")
    main_image: Optional[str] = Field(None, description="主图URL")
    image_urls: Optional[List[str]] = Field(None, description="图片URL列表")
    video_urls: Optional[List[str]] = Field(None, description="视频URL列表")
    description: Optional[str] = Field(None, description="车型描述(富文本)")
    price_range: Optional[str] = Field(None, description="价格区间")
    motor_power: Optional[float] = Field(None, description="电机功率(W)")
    battery_capacity: Optional[float] = Field(None, description="电池容量(Ah)")
    range: Optional[int] = Field(None, description="续航里程(km)")
    weight: Optional[float] = Field(None, description="重量(kg)")
    dimensions: Optional[str] = Field(None, description="尺寸")
    release_year: Optional[int] = Field(None, description="发布年份")
    category: Optional[str] = Field(None, description="分类")
    tags: Optional[List[str]] = Field(None, description="标签列表")
    sort_order: Optional[int] = Field(None, description="排序权重")
    is_top: Optional[bool] = Field(None, description="是否置顶")
    is_recommended: Optional[bool] = Field(None, description="是否推荐")
    recommend_start_time: Optional[datetime] = Field(None, description="推荐开始时间")
    recommend_end_time: Optional[datetime] = Field(None, description="推荐结束时间")

class VehicleStatusUpdate(BaseModel):
    """状态更新"""
    status: Optional[str] = Field(None, description="状态")
    audit_status: Optional[str] = Field(None, description="审核状态")
    publish_status: Optional[str] = Field(None, description="发布状态")
    audit_reason: Optional[str] = Field(None, description="审核意见")

class VehicleResponse(VehicleBase):
    """车型响应"""
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: str = Field(..., description="车型ID")
    status: str = Field(..., description="状态")
    audit_status: str = Field(..., description="审核状态")
    publish_status: str = Field(..., description="发布状态")
    published_at: Optional[datetime] = Field(None, description="发布时间")
    view_count: int = Field(0, description="浏览次数")
    share_count: int = Field(0, description="分享次数")
    like_count: int = Field(0, description="点赞次数")
    comment_count: int = Field(0, description="评论次数")
    favorite_count: int = Field(0, description="收藏次数")
    sort_order: int = Field(0, description="排序权重")
    is_top: bool = Field(False, description="是否置顶")
    is_recommended: bool = Field(False, description="是否推荐")
    recommend_start_time: Optional[datetime] = Field(None, description="推荐开始时间")
    recommend_end_time: Optional[datetime] = Field(None, description="推荐结束时间")
    audit_reason: Optional[str] = Field(None, description="审核意见")
    auditor: Optional[str] = Field(None, description="审核人")
    audited_at: Optional[datetime] = Field(None, description="审核时间")
    creator: Optional[str] = Field(None, description="创建者")
    created_at: datetime = Field(..., description="创建时间")
    updated_at: datetime = Field(..., description="更新时间")
    is_deleted: bool = Field(False, description="是否删除")

class VehicleListResponse(BaseModel):
    """车型列表响应"""
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: str = Field(..., description="车型ID")
    brand: str = Field(..., description="品牌名称")
    name: str = Field(..., description="车型名称")
    type: str = Field(..., description="车型类型")
    subtitle: Optional[str] = Field(None, description="车型副标题")
    main_image: Optional[str] = Field(None, description="主图URL")
    price_range: Optional[str] = Field(None, description="价格区间")
    motor_power: Optional[float] = Field(None, description="电机功率(W)")
    battery_capacity: Optional[float] = Field(None, description="电池容量(Ah)")
    range: Optional[int] = Field(None, description="续航里程(km)")
    category: str = Field(..., description="分类")
    status: str = Field(..., description="状态")
    publish_status: str = Field(..., description="发布状态")
    view_count: int = Field(0, description="浏览次数")
    like_count: int = Field(0, description="点赞次数")
    is_top: bool = Field(False, description="是否置顶")
    is_recommended: bool = Field(False, description="是否推荐")
    sort_order: int = Field(0, description="排序权重")
    published_at: Optional[datetime] = Field(None, description="发布时间")
    created_at: datetime = Field(..., description="创建时间")

class VehicleSearchParams(BaseModel):
    """搜索参数"""
    keyword: Optional[str] = Field(None, description="关键词")
    brand: Optional[str] = Field(None, description="品牌")
    type: Optional[str] = Field(None, description="车型类型")
    category: Optional[str] = Field(None, description="分类")
    status: Optional[str] = Field(None, description="状态")
    publish_status: Optional[str] = Field(None, description="发布状态")
    is_top: Optional[bool] = Field(None, description="是否置顶")
    is_recommended: Optional[bool] = Field(None, description="是否推荐")
    price_min: Optional[float] = Field(None, description="最低价格")
    price_max: Optional[float] = Field(None, description="最高价格")
    skip: int = Field(0, ge=0, description="跳过数量")
    limit: int = Field(20, ge=1, le=100, description="限制数量")
    order_by: Optional[str] = Field("created_at", description="排序字段")
    order_desc: bool = Field(True, description="是否降序")

class VehicleStatsUpdate(BaseModel):
    """统计数据更新"""
    view_count: Optional[int] = Field(None, description="浏览次数")
    share_count: Optional[int] = Field(None, description="分享次数")
    like_count: Optional[int] = Field(None, description="点赞次数")
    comment_count: Optional[int] = Field(None, description="评论次数")
    favorite_count: Optional[int] = Field(None, description="收藏次数")