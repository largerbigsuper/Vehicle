"""
品牌相关的数据模型
"""
from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime

class BrandBase(BaseModel):
    """品牌基础模型"""
    name: str = Field(..., min_length=1, max_length=100, description="品牌名称")
    display_name: str = Field(..., min_length=1, max_length=100, description="显示名称")
    logo_url: Optional[str] = Field(None, max_length=500, description="品牌Logo URL")
    description: Optional[str] = Field(None, description="品牌描述")
    country: Optional[str] = Field(None, max_length=50, description="品牌国家")
    website: Optional[str] = Field(None, max_length=200, description="官方网站")
    sort_order: int = Field(0, description="排序顺序")

class BrandCreate(BrandBase):
    """创建品牌模型"""
    pass

class BrandUpdate(BaseModel):
    """更新品牌模型"""
    name: Optional[str] = Field(None, min_length=1, max_length=100, description="品牌名称")
    display_name: Optional[str] = Field(None, min_length=1, max_length=100, description="显示名称")
    logo_url: Optional[str] = Field(None, max_length=500, description="品牌Logo URL")
    description: Optional[str] = Field(None, description="品牌描述")
    country: Optional[str] = Field(None, max_length=50, description="品牌国家")
    website: Optional[str] = Field(None, max_length=200, description="官方网站")
    is_active: Optional[bool] = Field(None, description="是否启用")
    sort_order: Optional[int] = Field(None, description="排序顺序")

class BrandResponse(BrandBase):
    """品牌响应模型"""
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class BrandListResponse(BaseModel):
    """品牌列表响应模型"""
    items: list[BrandResponse]
    total: int
    page: int
    page_size: int
    total_pages: int