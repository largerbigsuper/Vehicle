# 标准库
from abc import ABC, abstractmethod
from typing import TypeVar, Generic, List, Optional, Dict, Any

# 第三方库
from sqlalchemy.ext.asyncio import AsyncSession

# 本地应用
from ..core.events import EventBus, get_event_bus, BaseEvent
from ..core.logging import get_logger

T = TypeVar('T')
CreateSchemaType = TypeVar('CreateSchemaType')
UpdateSchemaType = TypeVar('UpdateSchemaType')

class BaseService(Generic[T], ABC):
    """异步基础服务类"""
    
    def __init__(self, db: AsyncSession, event_bus: EventBus = None):
        self.db = db
        self.event_bus = event_bus or get_event_bus()
        self.logger = get_logger(self.__class__.__name__)
    
    @abstractmethod
    def get_repository(self):
        """获取仓储实例"""
        pass
    
    async def get_by_id(self, id: int) -> Optional[T]:
        """根据ID获取实体"""
        return await self.get_repository().get_by_id(id)
    
    async def get_all(self, skip: int = 0, limit: int = 100) -> List[T]:
        """获取所有实体"""
        return await self.get_repository().get_all(skip=skip, limit=limit)
    
    async def get_count(self) -> int:
        """获取实体总数"""
        return await self.get_repository().get_count()
    
    async def create(self, obj_in: CreateSchemaType) -> T:
        """创建实体"""
        try:
            entity = await self.get_repository().create(obj_in)
            await self._publish_created_event(entity)
            return entity
        except Exception as e:
            self.logger.error(f"Error creating entity: {str(e)}")
            raise
    
    async def update(self, id: int, obj_in: UpdateSchemaType) -> Optional[T]:
        """更新实体"""
        try:
            entity = await self.get_repository().update(id, obj_in)
            if entity:
                await self._publish_updated_event(entity)
            return entity
        except Exception as e:
            self.logger.error(f"Error updating entity {id}: {str(e)}")
            raise
    
    async def delete(self, id: int) -> bool:
        """删除实体"""
        try:
            entity = await self.get_by_id(id)
            if entity:
                result = await self.get_repository().delete(id)
                if result:
                    await self._publish_deleted_event(entity)
                return result
            return False
        except Exception as e:
            self.logger.error(f"Error deleting entity {id}: {str(e)}")
            raise
    
    async def _publish_created_event(self, entity: T):
        """发布创建事件"""
        pass
    
    async def _publish_updated_event(self, entity: T):
        """发布更新事件"""
        pass
    
    async def _publish_deleted_event(self, entity: T):
        """发布删除事件"""
        pass
    
    async def publish_event(self, event: BaseEvent):
        """发布事件"""
        await self.event_bus.publish_async(event)

class BusinessService(BaseService[T]):
    """异步业务服务基类"""
    
    def __init__(self, db: AsyncSession, event_bus: EventBus = None):
        super().__init__(db, event_bus)
    
    async def validate_business_rules(self, entity: T, operation: str = "create") -> List[str]:
        """验证业务规则"""
        errors = []
        
        # 子类可以重写此方法添加具体的业务规则验证
        validation_method = f"_validate_{operation}"
        if hasattr(self, validation_method):
            method = getattr(self, validation_method)
            errors.extend(await method(entity))
        
        return errors
    
    async def create_with_validation(self, obj_in: CreateSchemaType) -> T:
        """带验证的创建"""
        # 先创建临时实体用于验证
        temp_entity = await self._create_temp_entity(obj_in)
        
        # 验证业务规则
        errors = await self.validate_business_rules(temp_entity, "create")
        if errors:
            raise ValueError(f"Business rule validation failed: {'; '.join(errors)}")
        
        return await self.create(obj_in)
    
    async def update_with_validation(self, id: int, obj_in: UpdateSchemaType) -> Optional[T]:
        """带验证的更新"""
        existing = await self.get_by_id(id)
        if not existing:
            return None
        
        # 创建更新后的临时实体用于验证
        temp_entity = await self._create_temp_entity_for_update(existing, obj_in)
        
        # 验证业务规则
        errors = await self.validate_business_rules(temp_entity, "update")
        if errors:
            raise ValueError(f"Business rule validation failed: {'; '.join(errors)}")
        
        return await self.update(id, obj_in)
    
    async def _create_temp_entity(self, obj_in: CreateSchemaType) -> T:
        """创建临时实体用于验证"""
        # 子类需要实现此方法
        raise NotImplementedError
    
    async def _create_temp_entity_for_update(self, existing: T, obj_in: UpdateSchemaType) -> T:
        """创建更新后的临时实体用于验证"""
        # 子类需要实现此方法
        raise NotImplementedError
