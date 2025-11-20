"""
文章相关的Pydantic模型
"""
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime
from enum import Enum

class ArticleStatus(str, Enum):
    """文章状态枚举"""
    DRAFT = "draft"
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    PUBLISHED = "published"

class AuditStatus(str, Enum):
    """审核状态枚举"""
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class PublishStatus(str, Enum):
    """发布状态枚举"""
    UNPUBLISHED = "unpublished"
    PUBLISHED = "published"
    ARCHIVED = "archived"

class ArticleBase(BaseModel):
    """文章基础模型"""
    title: str = Field(..., min_length=1, max_length=200, description="文章标题")
    subtitle: Optional[str] = Field(None, max_length=300, description="文章小标题/摘要")
    cover_image: Optional[str] = Field(None, max_length=500, description="封面图片URL")
    content: str = Field(..., min_length=1, description="文章内容(富文本)")
    author: str = Field(..., min_length=1, max_length=50, description="作者")
    article_type: str = Field(..., pattern="^(news|maintenance|modification)$", description="文章类型")
    category: str = Field(..., min_length=1, max_length=30, description="分类")
    tags: Optional[List[str]] = Field(default=None, description="标签列表")

class ArticleCreate(ArticleBase):
    """创建文章模型"""
    pass

class ArticleUpdate(BaseModel):
    """更新文章模型"""
    title: Optional[str] = Field(None, min_length=1, max_length=200, description="文章标题")
    subtitle: Optional[str] = Field(None, max_length=300, description="文章小标题/摘要")
    cover_image: Optional[str] = Field(None, max_length=500, description="封面图片URL")
    content: Optional[str] = Field(None, min_length=1, description="文章内容")
    author: Optional[str] = Field(None, min_length=1, max_length=50, description="作者")
    category: Optional[str] = Field(None, min_length=1, max_length=30, description="分类")
    tags: Optional[List[str]] = Field(None, description="标签列表")
    sort_order: Optional[int] = Field(None, description="排序权重")
    is_top: Optional[bool] = Field(None, description="是否置顶")
    is_recommended: Optional[bool] = Field(None, description="是否推荐")
    recommend_start_time: Optional[datetime] = Field(None, description="推荐开始时间")
    recommend_end_time: Optional[datetime] = Field(None, description="推荐结束时间")

class ArticleStatusUpdate(BaseModel):
    """文章状态更新模型"""
    status: Optional[ArticleStatus] = Field(None, description="文章状态")
    audit_status: Optional[AuditStatus] = Field(None, description="审核状态")
    publish_status: Optional[PublishStatus] = Field(None, description="发布状态")
    audit_reason: Optional[str] = Field(None, max_length=500, description="审核意见")
    auditor: Optional[str] = Field(None, max_length=50, description="审核人")

class ArticlePublish(BaseModel):
    """文章发布模型"""
    published_at: Optional[datetime] = Field(None, description="发布时间")

class ArticleResponse(ArticleBase):
    """文章响应模型"""
    id: str
    status: str
    audit_status: str
    publish_status: str
    published_at: Optional[datetime]
    
    # 统计字段
    view_count: int
    share_count: int
    like_count: int
    comment_count: int
    
    # 排序和推荐
    sort_order: int
    is_top: bool
    is_recommended: bool
    recommend_start_time: Optional[datetime]
    recommend_end_time: Optional[datetime]
    
    # 审核信息
    audit_reason: Optional[str]
    auditor: Optional[str]
    audited_at: Optional[datetime]
    
    # 时间字段
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

class ArticleListItem(BaseModel):
    """文章列表项模型"""
    id: str
    title: str
    subtitle: Optional[str]
    cover_image: Optional[str]
    author: str
    article_type: str
    category: str
    status: str
    audit_status: str
    publish_status: str
    published_at: Optional[datetime]
    view_count: int
    share_count: int
    like_count: int
    comment_count: int
    is_top: bool
    is_recommended: bool
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

class ArticleListResponse(BaseModel):
    """文章列表响应模型"""
    items: List[ArticleListItem]
    total: int
    page: int
    page_size: int
    total_pages: int

class ArticleStatsResponse(BaseModel):
    """文章统计响应模型"""
    total_articles: int
    published_articles: int
    draft_articles: int
    pending_articles: int
    total_views: int
    total_shares: int
    total_likes: int