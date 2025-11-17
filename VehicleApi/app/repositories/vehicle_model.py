from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, func
from .base import BaseRepository
from ..models.vehicle_model import VehicleModel

class VehicleModelRepository(BaseRepository[VehicleModel]):
    """异步车辆模型仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, VehicleModel)
    
    async def get_by_id(self, model_id: int) -> Optional[VehicleModel]:
        """根据ID获取车辆模型（预加载关系）"""
        result = await self.db.execute(
            select(VehicleModel).where(VehicleModel.id == model_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_brand(self, brand: str, skip: int = 0, limit: int = 100) -> List[VehicleModel]:
        """根据品牌获取车辆"""
        result = await self.db.execute(
            select(VehicleModel)
            .where(VehicleModel.brand.ilike(f"%{brand}%"))
            .offset(skip).limit(limit)
        )
        return result.scalars().all()
    
    async def search_by_keyword(self, keyword: str, skip: int = 0, limit: int = 100) -> List[VehicleModel]:
        """关键词搜索"""
        result = await self.db.execute(
            select(VehicleModel)
            .where(
                or_(
                    VehicleModel.brand.contains(keyword),
                    VehicleModel.model_name.contains(keyword),
                    VehicleModel.description.contains(keyword)
                )
            )
            .offset(skip).limit(limit)
        )
        return result.scalars().all()
    
    async def get_by_brand_and_model(self, brand: str, model_name: str) -> Optional[VehicleModel]:
        """根据品牌和型号获取车辆"""
        result = await self.db.execute(
            select(VehicleModel).where(
                VehicleModel.brand == brand,
                VehicleModel.model_name == model_name
            )
        )
        return result.scalar_one_or_none()
    
    async def get_by_type(self, vehicle_type: str, skip: int = 0, limit: int = 100) -> List[VehicleModel]:
        """根据类型获取车辆"""
        result = await self.db.execute(
            select(VehicleModel)
            .where(VehicleModel.type == vehicle_type)
            .offset(skip).limit(limit)
        )
        return result.scalars().all()
    
