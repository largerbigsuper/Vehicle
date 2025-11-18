"""
品牌仓储
"""
from typing import List, Optional, Tuple
from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from .base import BaseRepository
from ..models.brand import Brand
from ..models.vehicle_model import VehicleModel
from ..models.second_hand_vehicle import SecondHandVehicle

class BrandRepository(BaseRepository[Brand]):
    """品牌仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, Brand)
    
    async def get_active_brands(self) -> List[Brand]:
        """获取所有启用的品牌"""
        result = await self.db.execute(
            select(Brand)
            .where(Brand.is_active == True)
            .order_by(Brand.sort_order, Brand.name)
        )
        return result.scalars().all()
    
    async def search_brands(self, keyword: str, limit: int = 10) -> List[Brand]:
        """搜索品牌"""
        result = await self.db.execute(
            select(Brand)
            .where(
                and_(
                    Brand.is_active == True,
                    or_(
                        Brand.name.contains(keyword),
                        Brand.display_name.contains(keyword)
                    )
                )
            )
            .order_by(Brand.sort_order, Brand.name)
            .limit(limit)
        )
        return result.scalars().all()
    
    async def get_brands_with_search(
        self,
        search: Optional[str] = None,
        is_active: Optional[bool] = None,
        country: Optional[str] = None,
        skip: int = 0,
        limit: int = 20
    ) -> Tuple[List[Brand], int]:
        """带搜索条件的品牌列表"""
        conditions = []
        
        if search:
            conditions.append(
                or_(
                    Brand.name.contains(search),
                    Brand.display_name.contains(search)
                )
            )
        
        if is_active is not None:
            conditions.append(Brand.is_active == is_active)
        
        if country:
            conditions.append(Brand.country == country)
        
        # 构建查询
        query = select(Brand)
        count_query = select(func.count(Brand.id))
        
        if conditions:
            where_clause = and_(*conditions)
            query = query.where(where_clause)
            count_query = count_query.where(where_clause)
        
        query = query.order_by(Brand.sort_order, Brand.name).offset(skip).limit(limit)
        
        # 执行查询
        result = await self.db.execute(query)
        brands = result.scalars().all()
        
        count_result = await self.db.execute(count_query)
        total = count_result.scalar()
        
        return brands, total
    
    async def get_brand_vehicle_count(self, brand_id: int) -> int:
        """获取品牌下的车型数量"""
        result = await self.db.execute(
            select(func.count(VehicleModel.id))
            .where(VehicleModel.brand_id == brand_id)
        )
        return result.scalar() or 0
    
    async def get_brand_stats_data(self) -> List[dict]:
        """获取品牌统计数据"""
        query = select(
            Brand.id,
            Brand.name,
            Brand.display_name,
            Brand.logo_url,
            func.count(VehicleModel.id).label('vehicle_count'),
            func.count(SecondHandVehicle.id).label('second_hand_count')
        ).select_from(
            Brand
            .outerjoin(VehicleModel, Brand.id == VehicleModel.brand_id)
            .outerjoin(SecondHandVehicle, Brand.id == SecondHandVehicle.brand_id)
        ).where(
            Brand.is_active == True
        ).group_by(
            Brand.id, Brand.name, Brand.display_name, Brand.logo_url
        ).order_by(
            Brand.sort_order, Brand.name
        )
        
        result = await self.db.execute(query)
        return [dict(row._mapping) for row in result.all()]