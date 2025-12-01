# 标准库
from datetime import datetime
from typing import Optional, Dict, Any, List, Tuple

# 第三方库
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

# 本地应用
from .base import BusinessService
from ..models.second_hand_vehicle import SecondHandVehicle
from ..repositories.second_hand_vehicle import SecondHandVehicleRepository
from ..schemas.second_hand_vehicle import SecondHandVehicleCreate, SecondHandVehicleUpdate

class SecondHandVehicleService(BusinessService[SecondHandVehicle]):
    """二手车服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = SecondHandVehicleRepository(db)

    def get_repository(self):
        return self._repository

    async def get_vehicles_paginated(
        self,
        page: int = 1,
        size: int = 20,
        filters: Optional[Dict[str, Any]] = None
    ) -> Tuple[List[SecondHandVehicle], int]:
        """分页获取二手车列表"""
        skip = (page - 1) * size
        return await self._repository.get_vehicles_paginated(
            skip=skip,
            limit=size,
            filters=filters
        )

    async def get_published_vehicles(
        self,
        page: int = 1,
        size: int = 20
    ) -> Tuple[List[SecondHandVehicle], int]:
        """获取已发布的二手车"""
        skip = (page - 1) * size
        vehicles = await self._repository.get_published(skip, size)
        # 返回车辆列表和总数（这里简化为返回当前数量）
        return vehicles, len(vehicles)

    async def get_user_vehicles(
        self,
        user_id: int,
        page: int = 1,
        size: int = 20
    ) -> Tuple[List[SecondHandVehicle], int]:
        """获取用户发布的二手车"""
        skip = (page - 1) * size
        return await self._repository.get_user_vehicles(user_id, skip, size)

    async def search_vehicles(
        self,
        keyword: str,
        page: int = 1,
        size: int = 20,
        filters: Optional[Dict[str, Any]] = None
    ) -> Tuple[List[SecondHandVehicle], int]:
        """搜索二手车"""
        skip = (page - 1) * size
        return await self._repository.search_vehicles(keyword, skip, size, filters)

    async def update_vehicle_status(self, vehicle_id: int, status: str) -> bool:
        """更新车辆状态"""
        return await self._repository.update_status(vehicle_id, status)

    async def _validate_create(self, entity: SecondHandVehicle) -> List[str]:
        """验证创建规则"""
        errors = []
        
        # 检查价格
        if hasattr(entity, 'price') and entity.price and entity.price <= 0:
            errors.append("价格必须大于0")
        
        # 检查年份
        if hasattr(entity, 'year') and entity.year:

            current_year = datetime.now().year
            if entity.year > current_year or entity.year < 1900:
                errors.append(f"年份必须在1900-{current_year}之间")
        
        return errors

    async def _create_temp_entity(self, obj_in: SecondHandVehicleCreate) -> SecondHandVehicle:
        """创建临时实体用于验证"""
        return SecondHandVehicle(**obj_in.model_dump())

    async def _create_temp_entity_for_update(self, existing: SecondHandVehicle, obj_in: SecondHandVehicleUpdate) -> SecondHandVehicle:
        """创建更新后的临时实体"""
        update_data = obj_in.model_dump(exclude_unset=True)
        temp_entity = SecondHandVehicle(**existing.__dict__)
        for field, value in update_data.items():
            setattr(temp_entity, field, value)
        return temp_entity