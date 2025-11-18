"""
品牌相关的Pydantic模型
"""
from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field, HttpUrl

class BrandBase(BaseModel):
    """品牌基础模型"""
    name: str = Field(..., min_length=1, max_length=100, description="品牌名称")
    display_name: str = Field(..., min_length=1, max_length=100, description="显示名称")
    logo_url: Optional[str] = Field(None, max_length=500, description="品牌Logo URL")
    description: Optional[str] = Field(None, description="品牌描述")
    country: Optional[str] = Field(None, max_length=50, description="品牌国家")
    website: Optional[str] = Field(None, max_length=200, description="官方网站")
    is_active: bool = Field(True, description="是否启用")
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
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class BrandListResponse(BaseModel):
    """品牌列表响应模型"""
    brands: List[BrandResponse]

class BrandStatsResponse(BaseModel):
    """品牌统计响应模型"""
    id: int
    name: str
    display_name: str
    logo_url: Optional[str]
    vehicle_count: int = Field(description="车型数量")
    second_hand_count: int = Field(description="二手车数量")
    
    class Config:
        from_attributes = True