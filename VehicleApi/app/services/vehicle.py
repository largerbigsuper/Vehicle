from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from .base import BusinessService
from ..models import VehicleModel
from ..schemas.vehicle_model import VehicleModelCreate, VehicleModelUpdate
from ..repositories.vehicle_model import VehicleModelRepository

class VehicleService(BusinessService[VehicleModel]):
    """异步车辆服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = VehicleModelRepository(db)
    
    async def count(self) -> int:
        """统计总数量"""
        return await self._repository.count()
    
    async def count_by_brand(self, brand: str) -> int:
        """按品牌统计数量"""
        return await self._repository.count({"brand": brand})
    
    def get_repository(self) -> VehicleModelRepository:
        return self._repository
    
    async def get_by_brand(self, brand: str, skip: int = 0, limit: int = 100) -> List[VehicleModel]:
        """根据品牌获取车辆"""
        return await self._repository.get_by_brand(brand, skip, limit)
    
    async def search(self, keyword: str, skip: int = 0, limit: int = 100) -> List[VehicleModel]:
        """搜索车辆"""
        return await self._repository.search_by_keyword(keyword, skip, limit)
    
    async def _publish_created_event(self, entity: VehicleModel):
        """发布车辆创建事件"""
        try:
            from ..core.events import VehicleCreatedEvent
            event = VehicleCreatedEvent(
                vehicle_id=entity.id,
                brand=entity.brand,
                model=entity.model_name
            )
            await self.publish_event(event)
        except ImportError:
            # 如果事件系统不可用，记录日志但不阻止业务流程
            self.logger.warning("Event system not available, skipping event publication")
    
    async def _validate_create(self, entity: VehicleModel) -> List[str]:
        """验证创建规则"""
        errors = []
        
        # 检查品牌和型号组合是否已存在
        existing = await self._repository.get_by_brand_and_model(entity.brand, entity.model_name)
        if existing:
            errors.append(f"车辆 {entity.brand} {entity.model_name} 已存在")
        
        # 检查价格范围
        if hasattr(entity, 'price') and entity.price and entity.price <= 0:
            errors.append("价格必须大于0")
        
        return errors
    
    async def _create_temp_entity(self, obj_in: VehicleModelCreate) -> VehicleModel:
        """创建临时实体用于验证"""
        return VehicleModel(**obj_in.dict())
    
    async def _create_temp_entity_for_update(self, existing: VehicleModel, obj_in: VehicleModelUpdate) -> VehicleModel:
        """创建更新后的临时实体"""
        update_data = obj_in.dict(exclude_unset=True)
        temp_entity = VehicleModel(**existing.__dict__)
        for field, value in update_data.items():
            setattr(temp_entity, field, value)
        return temp_entity