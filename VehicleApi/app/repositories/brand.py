"""
品牌数据访问层
"""
from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import desc, asc, func, select

from .base import BaseRepository
from ..models.brand import Brand
from ..schemas.brand import BrandCreate, BrandUpdate

class BrandRepository(BaseRepository[Brand]):
    """品牌仓储类"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, Brand)
    
    async def get_by_name(self, name: str) -> Optional[Brand]:
        """根据品牌名称获取品牌"""
        result = await self.db.execute(select(Brand).where(Brand.name == name))
        return result.scalar_one_or_none()
    
    async def get_active_brands(self, skip: int = 0, limit: int = 100) -> List[Brand]:
        """获取启用的品牌列表"""
        result = await self.db.execute(
            select(Brand)
            .where(Brand.is_active == True)
            .order_by(asc(Brand.sort_order), asc(Brand.name))
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()
    
    async def search_brands(self, 
                           keyword: Optional[str] = None,
                           country: Optional[str] = None,
                           is_active: Optional[bool] = None,
                           skip: int = 0, 
                           limit: int = 100) -> Tuple[List[Brand], int]:
        """搜索品牌"""
        query = select(Brand)
        
        # 关键词搜索
        if keyword:
            query = query.where(
                Brand.name.contains(keyword) | 
                Brand.display_name.contains(keyword) |
                Brand.description.contains(keyword)
            )
        
        # 国家筛选
        if country:
            query = query.where(Brand.country == country)
        
        # 状态筛选
        if is_active is not None:
            query = query.where(Brand.is_active == is_active)
        
        # 获取总数
        count_query = select(func.count(Brand.id))
        
        # 应用相同的筛选条件
        if keyword:
            count_query = count_query.where(
                Brand.name.contains(keyword) | 
                Brand.display_name.contains(keyword) |
                Brand.description.contains(keyword)
            )
        
        if country:
            count_query = count_query.where(Brand.country == country)
        
        if is_active is not None:
            count_query = count_query.where(Brand.is_active == is_active)
        
        count_result = await self.db.execute(count_query)
        total = count_result.scalar()
        
        # 分页和排序
        items_result = await self.db.execute(
            query.order_by(asc(Brand.sort_order), asc(Brand.name))
            .offset(skip)
            .limit(limit)
        )
        items = items_result.scalars().all()
        
        return items, total
    
    async def update_sort_order(self, brand_id: int, sort_order: int) -> Optional[Brand]:
        """更新品牌排序"""
        brand = await self.get_by_id(brand_id)
        if brand:
            brand.sort_order = sort_order
            await self.db.commit()
            await self.db.refresh(brand)
        return brand
    
    async def toggle_active_status(self, brand_id: int) -> Optional[Brand]:
        """切换品牌启用状态"""
        brand = await self.get_by_id(brand_id)
        if brand:
            brand.is_active = not brand.is_active
            await self.db.commit()
            await self.db.refresh(brand)
        return brand