from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, distinct
from .base import BaseRepository
from ..models import Permission

class PermissionRepository(BaseRepository[Permission]):
    """权限仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, Permission)
    
    async def get_by_code(self, code: str) -> Optional[Permission]:
        """根据权限代码获取权限"""
        result = await self.db.execute(
            select(Permission).where(Permission.code == code)
        )
        return result.scalar_one_or_none()
    
    async def get_permissions_paginated(
        self, 
        skip: int = 0, 
        limit: int = 100,
        search: Optional[str] = None,
        resource: Optional[str] = None,
        action: Optional[str] = None
    ) -> Tuple[List[Permission], int]:
        """分页获取权限列表"""
        query = select(Permission)
        count_query = select(func.count(Permission.id))
        
        # 搜索条件
        if search:
            search_filter = or_(
                Permission.code.contains(search),
                Permission.name.contains(search),
                Permission.description.contains(search)
            )
            query = query.where(search_filter)
            count_query = count_query.where(search_filter)
        
        # 资源过滤
        if resource:
            query = query.where(Permission.resource == resource)
            count_query = count_query.where(Permission.resource == resource)
        
        # 操作过滤
        if action:
            query = query.where(Permission.action == action)
            count_query = count_query.where(Permission.action == action)
        
        # 获取总数
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # 获取分页数据
        query = query.order_by(Permission.resource, Permission.action).offset(skip).limit(limit)
        result = await self.db.execute(query)
        permissions = list(result.scalars().all())
        
        return permissions, total
    
    async def get_all_resources(self) -> List[str]:
        """获取所有资源类型"""
        result = await self.db.execute(
            select(distinct(Permission.resource)).order_by(Permission.resource)
        )
        return list(result.scalars().all())
    
    async def get_all_actions(self) -> List[str]:
        """获取所有操作类型"""
        result = await self.db.execute(
            select(distinct(Permission.action)).order_by(Permission.action)
        )
        return list(result.scalars().all())
    
    async def get_all_permissions(
        self,
        search: Optional[str] = None,
        resource: Optional[str] = None,
        action: Optional[str] = None
    ) -> List[Permission]:
        """获取全部权限"""
        query = select(Permission)
        
        # 搜索条件
        if search:
            search_filter = or_(
                Permission.code.contains(search),
                Permission.name.contains(search),
                Permission.description.contains(search)
            )
            query = query.where(search_filter)
        
        # 资源过滤
        if resource:
            query = query.where(Permission.resource == resource)
        
        # 操作过滤
        if action:
            query = query.where(Permission.action == action)
        
        query = query.order_by(Permission.resource, Permission.action)
        result = await self.db.execute(query)
        return list(result.scalars().all())