# 标准库
from typing import TypeVar, Generic, List, Optional, Dict, Any, Type
from abc import ABC, abstractmethod

# 第三方库
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, func

# 本地应用
from ..database import Base
from ..core.query_analyzer import QueryMonitorMixin

T = TypeVar('T', bound=Base)
CreateSchemaType = TypeVar('CreateSchemaType')
UpdateSchemaType = TypeVar('UpdateSchemaType')

class BaseRepository(Generic[T], QueryMonitorMixin, ABC):
    """基础仓储类"""
    
    def __init__(self, db: AsyncSession, model: Type[T]):
        self.db = db
        self.model = model
    
    async def get_by_id(self, id) -> Optional[T]:
        """根据ID获取实体"""
        query = select(self.model).where(self.model.id == id)
        result = await self.execute_with_monitoring(self.db, query, query_type=f"{self.model.__name__}_get_by_id")
        return result.scalar_one_or_none()
    
    async def get_all(self, skip: int = 0, limit: int = 100) -> List[T]:
        """获取所有实体"""
        query = select(self.model).offset(skip).limit(limit)
        result = await self.execute_with_monitoring(self.db, query, query_type=f"{self.model.__name__}_get_all")
        return result.scalars().all()
    
    async def get_count(self) -> int:
        """获取实体总数"""
        query = select(func.count(self.model.id))
        result = await self.execute_with_monitoring(self.db, query, query_type=f"{self.model.__name__}_get_count")
        return result.scalar()
    
    async def get_by_field(self, field_name: str, value: Any) -> Optional[T]:
        """根据字段获取实体"""
        field = getattr(self.model, field_name)
        result = await self.db.execute(select(self.model).where(field == value))
        return result.scalar_one_or_none()
    
    async def get_many_by_field(self, field_name: str, value: Any, skip: int = 0, limit: int = 100) -> List[T]:
        """根据字段获取多个实体"""
        field = getattr(self.model, field_name)
        result = await self.db.execute(
            select(self.model).where(field == value).offset(skip).limit(limit)
        )
        return result.scalars().all()
    
    async def create(self, obj_in: CreateSchemaType) -> T:
        """创建实体"""
        if hasattr(obj_in, 'model_dump'):
            obj_data = obj_in.model_dump()
        elif hasattr(obj_in, 'dict'):
            obj_data = obj_in.dict()
        else:
            obj_data = obj_in
        
        # 过滤掉不属于模型的字段
        model_fields = {c.name for c in self.model.__table__.columns}
        filtered_data = {k: v for k, v in obj_data.items() if k in model_fields}
        
        # 添加时间戳字段
        from datetime import datetime
        if hasattr(self.model, 'created_at') and 'created_at' not in filtered_data:
            filtered_data['created_at'] = datetime.utcnow()
        if hasattr(self.model, 'updated_at') and 'updated_at' not in filtered_data:
            filtered_data['updated_at'] = datetime.utcnow()
        
        try:
            db_obj = self.model(**filtered_data)
            self.db.add(db_obj)
            await self.db.commit()
            await self.db.refresh(db_obj)
            return db_obj
        except Exception as e:
            await self.db.rollback()
            raise e
    
    async def update(self, id, obj_in: UpdateSchemaType) -> Optional[T]:
        """更新实体"""
        db_obj = await self.get_by_id(id)
        if not db_obj:
            return None
        
        if hasattr(obj_in, 'model_dump'):
            update_data = obj_in.model_dump(exclude_unset=True)
        elif hasattr(obj_in, 'dict'):
            update_data = obj_in.dict(exclude_unset=True)
        else:
            update_data = obj_in
        
        # 过滤掉不属于模型的字段
        model_fields = {c.name for c in self.model.__table__.columns}
        update_data = {k: v for k, v in update_data.items() if k in model_fields}
        
        for field, value in update_data.items():
            if hasattr(db_obj, field):
                setattr(db_obj, field, value)
        
        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj
    
    async def delete(self, id) -> bool:
        """删除实体"""
        db_obj = await self.get_by_id(id)
        if db_obj:
            await self.db.delete(db_obj)
            await self.db.commit()
            return True
        return False
    
    async def count(self, filters: Dict[str, Any] = None) -> int:
        """统计数量"""
        query = select(func.count(self.model.id))
        if filters:
            query = self._apply_filters(query, filters)
        result = await self.execute_with_monitoring(self.db, query, query_type=f"{self.model.__name__}_count")
        return result.scalar()
    
    async def exists(self, id) -> bool:
        """检查实体是否存在"""
        result = await self.db.execute(select(self.model).where(self.model.id == id))
        return result.scalar_one_or_none() is not None
    
    async def search(self, filters: Dict[str, Any] = None, skip: int = 0, limit: int = 100) -> List[T]:
        """搜索实体"""
        query = select(self.model)
        if filters:
            query = self._apply_filters(query, filters)
        result = await self.db.execute(query.offset(skip).limit(limit))
        return result.scalars().all()
    
    def _apply_filters(self, query, filters: Dict[str, Any]):
        """应用过滤条件"""
        for field_name, value in filters.items():
            if hasattr(self.model, field_name):
                field = getattr(self.model, field_name)
                if isinstance(value, dict):
                    # 支持操作符 {"gt": 100, "lt": 200}
                    for op, op_value in value.items():
                        if op == "gt":
                            query = query.where(field > op_value)
                        elif op == "lt":
                            query = query.where(field < op_value)
                        elif op == "gte":
                            query = query.where(field >= op_value)
                        elif op == "lte":
                            query = query.where(field <= op_value)
                        elif op == "like":
                            query = query.where(field.like(f"%{op_value}%"))
                        elif op == "in":
                            query = query.where(field.in_(op_value))
                elif isinstance(value, list):
                    query = query.where(field.in_(value))
                else:
                    query = query.where(field == value)
        return query