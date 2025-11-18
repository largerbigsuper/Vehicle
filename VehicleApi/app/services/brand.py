"""
品牌服务
"""
from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession

from .base import BusinessService
from ..models.brand import Brand
from ..models.vehicle_model import VehicleModel
from ..models.second_hand_vehicle import SecondHandVehicle
from ..repositories.brand import BrandRepository
from ..schemas.brand import BrandCreate, BrandUpdate, BrandStatsResponse
from ..core.exceptions import ValidationException, ResourceNotFoundException

class BrandService(BusinessService[Brand]):
    """品牌服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = BrandRepository(db)
    
    def get_repository(self):
        return self._repository
    
    async def create_brand(self, brand_data: BrandCreate) -> Brand:
        """创建品牌"""
        # 检查品牌名称是否已存在
        existing = await self._repository.get_by_field("name", brand_data.name)
        if existing:
            raise ValidationException(f"品牌名称 '{brand_data.name}' 已存在")
        
        return await self._repository.create(brand_data)
    
    async def update_brand(self, brand_id: int, brand_data: BrandUpdate) -> Optional[Brand]:
        """更新品牌"""
        brand = await self._repository.get_by_id(brand_id)
        if not brand:
            return None
        
        # 如果更新名称，检查是否重复
        if brand_data.name and brand_data.name != brand.name:
            existing = await self._repository.get_by_field("name", brand_data.name)
            if existing:
                raise ValidationException(f"品牌名称 '{brand_data.name}' 已存在")
        
        return await self._repository.update(brand_id, brand_data)
    
    async def delete_brand(self, brand_id: int) -> bool:
        """删除品牌"""
        brand = await self._repository.get_by_id(brand_id)
        if not brand:
            return False
        
        # 检查是否有关联的车型
        vehicle_count = await self._repository.get_brand_vehicle_count(brand_id)
        
        if vehicle_count > 0:
            raise ValidationException(f"无法删除品牌，存在 {vehicle_count} 个关联车型")
        
        return await self._repository.delete(brand_id)
    
    async def get_brands_paginated(
        self,
        page: int = 1,
        size: int = 20,
        search: Optional[str] = None,
        is_active: Optional[bool] = None,
        country: Optional[str] = None
    ) -> Tuple[List[Brand], int]:
        """分页获取品牌列表"""
        skip = (page - 1) * size
        return await self._repository.get_brands_with_search(
            search=search,
            is_active=is_active,
            country=country,
            skip=skip,
            limit=size
        )
    
    async def get_active_brands(self) -> List[Brand]:
        """获取所有启用的品牌"""
        return await self._repository.get_active_brands()
    
    async def get_brand_stats(self) -> List[BrandStatsResponse]:
        """获取品牌统计信息"""
        stats_data = await self._repository.get_brand_stats_data()
        
        return [
            BrandStatsResponse(
                id=row['id'],
                name=row['name'],
                display_name=row['display_name'],
                logo_url=row['logo_url'],
                vehicle_count=row['vehicle_count'] or 0,
                second_hand_count=row['second_hand_count'] or 0
            )
            for row in stats_data
        ]
    
    async def search_brands(self, keyword: str, limit: int = 10) -> List[Brand]:
        """搜索品牌"""
        return await self._repository.search_brands(keyword, limit)