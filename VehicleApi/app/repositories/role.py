from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from sqlalchemy.orm import selectinload
from .base import BaseRepository
from ..models import Role, Permission

class RoleRepository(BaseRepository[Role]):
    """角色仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, Role)
    
    async def get_by_id(self, role_id: int) -> Optional[Role]:
        """根据ID获取角色（预加载权限）"""
        result = await self.db.execute(
            select(Role).where(Role.id == role_id)
            .options(selectinload(Role.permissions))
        )
        return result.scalar_one_or_none()
    
    async def get_by_name(self, name: str) -> Optional[Role]:
        """根据角色名获取角色"""
        result = await self.db.execute(
            select(Role).where(Role.name == name)
            .options(selectinload(Role.permissions))
        )
        return result.scalar_one_or_none()
    
    async def get_roles_paginated(
        self, 
        skip: int = 0, 
        limit: int = 100,
        search: Optional[str] = None,
        is_active: Optional[bool] = None
    ) -> Tuple[List[Role], int]:
        """分页获取角色列表"""
        query = select(Role).options(selectinload(Role.permissions))
        count_query = select(func.count(Role.id))
        
        # 搜索条件
        if search:
            search_filter = or_(
                Role.name.contains(search),
                Role.display_name.contains(search),
                Role.description.contains(search)
            )
            query = query.where(search_filter)
            count_query = count_query.where(search_filter)
        
        # 状态过滤
        if is_active is not None:
            query = query.where(Role.is_active == is_active)
            count_query = count_query.where(Role.is_active == is_active)
        
        # 获取总数
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # 获取分页数据
        query = query.order_by(Role.created_at.desc()).offset(skip).limit(limit)
        result = await self.db.execute(query)
        roles = list(result.scalars().all())
        
        return roles, total
    
    async def get_role_permissions(self, role_id: int) -> List[str]:
        """获取角色权限列表"""
        from ..models.role import role_permissions
        
        result = await self.db.execute(
            select(Permission.code)
            .select_from(Permission)
            .join(role_permissions, Permission.id == role_permissions.c.permission_id)
            .where(role_permissions.c.role_id == role_id)
        )
        return list(result.scalars().all())
    
    async def assign_permissions(self, role_id: int, permission_codes: List[str]) -> bool:
        """分配权限给角色"""
        # 获取角色
        role_result = await self.db.execute(
            select(Role).where(Role.id == role_id)
            .options(selectinload(Role.permissions))
        )
        role = role_result.scalar_one_or_none()
        if not role:
            return False
        
        # 获取权限
        perm_result = await self.db.execute(
            select(Permission).where(Permission.code.in_(permission_codes))
        )
        permissions = list(perm_result.scalars().all())
        
        # 添加新权限（避免重复）
        existing_codes = {perm.code for perm in role.permissions}
        for permission in permissions:
            if permission.code not in existing_codes:
                role.permissions.append(permission)
        
        await self.db.commit()
        return True
    
    async def remove_permissions(self, role_id: int, permission_codes: List[str]) -> bool:
        """移除角色权限"""
        role_result = await self.db.execute(
            select(Role).where(Role.id == role_id)
            .options(selectinload(Role.permissions))
        )
        role = role_result.scalar_one_or_none()
        if not role:
            return False
        
        # 移除指定权限
        permissions_to_remove = [
            perm for perm in role.permissions 
            if perm.code in permission_codes
        ]
        
        for permission in permissions_to_remove:
            role.permissions.remove(permission)
        
        await self.db.commit()
        return True