from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import desc, and_, select
from .base import BaseRepository
from ..models.second_hand_vehicle import SecondHandVehicle
from ..models.vehicle_model import VehicleModel

class SecondHandVehicleRepository(BaseRepository[SecondHandVehicle]):
    """二手车仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, SecondHandVehicle)
    
    async def get_by_id(self, vehicle_id: int) -> Optional[SecondHandVehicle]:
        """根据ID获取二手车（预加载关系）"""
        result = await self.db.execute(
            select(SecondHandVehicle).where(SecondHandVehicle.id == vehicle_id)
            .options(
                selectinload(SecondHandVehicle.model),
                selectinload(SecondHandVehicle.user)
            )
        )
        return result.scalar_one_or_none()
    
    async def get_published(self, skip: int = 0, limit: int = 100) -> List[SecondHandVehicle]:
        """获取已发布的二手车"""
        result = await self.db.execute(
            select(SecondHandVehicle)
            .options(
                selectinload(SecondHandVehicle.model),
                selectinload(SecondHandVehicle.user)
            )
            .where(SecondHandVehicle.status == "published")
            .order_by(desc(SecondHandVehicle.created_at))
            .offset(skip).limit(limit)
        )
        return list(result.scalars().all())
    
    async def get_by_user(self, user_id: int, skip: int = 0, limit: int = 100) -> List[SecondHandVehicle]:
        """获取用户的二手车"""
        result = await self.db.execute(
            select(SecondHandVehicle)
            .options(
                selectinload(SecondHandVehicle.model),
                selectinload(SecondHandVehicle.user)
            )
            .where(SecondHandVehicle.user_id == user_id)
            .order_by(desc(SecondHandVehicle.created_at))
            .offset(skip).limit(limit)
        )
        return list(result.scalars().all())
    
    async def update_status(self, vehicle_id: int, status: str) -> bool:
        """更新车辆状态"""
        vehicle = await self.get_by_id(vehicle_id)
        if vehicle:
            vehicle.status = status
            await self.db.commit()
            return True
        return False