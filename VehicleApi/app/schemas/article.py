"""
文章相关的Pydantic模型
"""
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class ArticleBase(BaseModel):
    """文章基础模型"""
    title: str = Field(..., min_length=1, max_length=200, description="文章标题")
    content: str = Field(..., min_length=1, description="文章内容")
    author: str = Field(..., min_length=1, max_length=50, description="作者")
    article_type: str = Field(..., pattern="^(news|maintenance|modification)$", description="文章类型")
    category: str = Field(..., min_length=1, max_length=30, description="分类")
    tags: Optional[List[str]] = Field(default=None, description="标签列表")
    image_urls: Optional[List[str]] = Field(default=None, description="图片URL列表")
    video_urls: Optional[List[str]] = Field(default=None, description="视频URL列表")

class ArticleCreate(ArticleBase):
    """创建文章模型"""
    pass

class ArticleUpdate(BaseModel):
    """更新文章模型"""
    title: Optional[str] = Field(None, min_length=1, max_length=200, description="文章标题")
    content: Optional[str] = Field(None, min_length=1, description="文章内容")
    author: Optional[str] = Field(None, min_length=1, max_length=50, description="作者")
    category: Optional[str] = Field(None, min_length=1, max_length=30, description="分类")
    tags: Optional[List[str]] = Field(None, description="标签列表")
    image_urls: Optional[List[str]] = Field(None, description="图片URL列表")
    video_urls: Optional[List[str]] = Field(None, description="视频URL列表")

class ArticleResponse(ArticleBase):
    """文章响应模型"""
    id: int
    views: int
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

class ArticleListResponse(BaseModel):
    """文章列表响应模型"""
    items: List[ArticleResponse]
    total: int
    page: int
    page_size: int
    total_pages: int