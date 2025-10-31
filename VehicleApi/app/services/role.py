from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from sqlalchemy.orm import selectinload
from fastapi import HTTPException
from .base import BusinessService
from ..repositories.role import RoleRepository
from ..schemas.role import RoleCreate, RoleUpdate
from ..models import Role

class RoleService(BusinessService[Role]):
    """角色服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = RoleRepository(db)
    
    def get_repository(self):
        return self._repository
    
    async def get_roles_paginated(
        self,
        page: int = 1,
        size: int = 20,
        search: Optional[str] = None,
        is_active: Optional[bool] = None
    ) -> Tuple[List[Role], int]:
        """分页获取角色列表"""
        skip = (page - 1) * size
        return await self._repository.get_roles_paginated(
            skip=skip,
            limit=size,
            search=search,
            is_active=is_active
        )
    
    async def create_role(self, role_data: RoleCreate) -> Role:
        """创建角色"""
        # 检查角色名是否已存在
        existing_role = await self._repository.get_by_name(role_data.name)
        if existing_role:
            raise HTTPException(status_code=400, detail="角色名已存在")
        
        role_dict = role_data.model_dump()
        role = Role(**role_dict)
        return await self._repository.create(role)
    
    async def update_role(self, role_id: int, role_data: RoleUpdate) -> Optional[Role]:
        """更新角色"""
        role = await self._repository.get_by_id(role_id)
        if not role:
            return None
        
        # 检查系统角色
        if role.is_system and role_data.name and role_data.name != role.name:
            raise HTTPException(status_code=400, detail="不能修改系统角色名称")
        
        # 检查角色名冲突
        if role_data.name and role_data.name != role.name:
            existing_role = await self._repository.get_by_name(role_data.name)
            if existing_role:
                raise HTTPException(status_code=400, detail="角色名已存在")
        
        update_dict = role_data.model_dump(exclude_unset=True)
        return await self._repository.update(role_id, update_dict)
    
    async def delete_role(self, role_id: int) -> bool:
        """删除角色"""
        role = await self._repository.get_by_id(role_id)
        if not role:
            return False
        
        if role.is_system:
            raise HTTPException(status_code=400, detail="不能删除系统角色")
        
        return await self._repository.delete(role_id)
    
    async def get_role_permissions(self, role_id: int) -> List[str]:
        """获取角色权限"""
        return await self._repository.get_role_permissions(role_id)
    
    async def assign_permissions(self, role_id: int, permission_codes: List[str]) -> bool:
        """分配权限给角色"""
        return await self._repository.assign_permissions(role_id, permission_codes)
    
    async def remove_permissions(self, role_id: int, permission_codes: List[str]) -> bool:
        """移除角色权限"""
        return await self._repository.remove_permissions(role_id, permission_codes)