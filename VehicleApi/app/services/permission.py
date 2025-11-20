from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from .base import BusinessService
from ..repositories.permission import PermissionRepository
from ..schemas.permission import PermissionCreate, PermissionUpdate
from ..models import Permission

class PermissionService(BusinessService[Permission]):
    """权限服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = PermissionRepository(db)
    
    def get_repository(self):
        return self._repository
    
    async def get_permissions_paginated(
        self,
        page: int = 1,
        size: int = 20,
        search: Optional[str] = None,
        resource: Optional[str] = None,
        action: Optional[str] = None
    ) -> Tuple[List[Permission], int]:
        """分页获取权限列表"""
        skip = (page - 1) * size
        return await self._repository.get_permissions_paginated(
            skip=skip,
            limit=size,
            search=search,
            resource=resource,
            action=action
        )
    
    async def create_permission(self, permission_data: PermissionCreate) -> Permission:
        """创建权限"""
        # 检查权限代码是否已存在
        existing_permission = await self._repository.get_by_code(permission_data.code)
        if existing_permission:
            raise HTTPException(status_code=400, detail="权限代码已存在")
        
        permission_dict = permission_data.model_dump()
        permission = Permission(**permission_dict)
        return await self._repository.create(permission)
    
    async def update_permission(self, permission_id: int, permission_data: PermissionUpdate) -> Optional[Permission]:
        """更新权限"""
        permission = await self._repository.get_by_id(permission_id)
        if not permission:
            return None
        
        # 检查权限代码冲突
        if permission_data.code and permission_data.code != permission.code:
            existing_permission = await self._repository.get_by_code(permission_data.code)
            if existing_permission:
                raise HTTPException(status_code=400, detail="权限代码已存在")
        
        update_dict = permission_data.model_dump(exclude_unset=True)
        return await self._repository.update(permission_id, update_dict)
    
    async def delete_permission(self, permission_id: int) -> bool:
        """删除权限"""
        return await self._repository.delete(permission_id)
    
    async def get_all_resources(self) -> List[str]:
        """获取所有资源类型"""
        return await self._repository.get_all_resources()
    
    async def get_all_actions(self) -> List[str]:
        """获取所有操作类型"""
        return await self._repository.get_all_actions()
    
    async def get_all_permissions(
        self,
        search: Optional[str] = None,
        resource: Optional[str] = None,
        action: Optional[str] = None
    ) -> List[Permission]:
        """获取全部权限"""
        return await self._repository.get_all_permissions(
            search=search,
            resource=resource,
            action=action
        )
    
    async def create_permissions_batch(self, permissions_data: List[dict]) -> List[Permission]:
        """批量创建权限"""
        permissions = []
        for perm_data in permissions_data:
            # 生成权限代码
            if 'code' not in perm_data:
                perm_data['code'] = f"{perm_data['resource']}:{perm_data['action']}"
            
            # 检查权限代码是否已存在
            existing_permission = await self._repository.get_by_code(perm_data['code'])
            if existing_permission:
                continue  # 跳过已存在的权限
            
            created_permission = await self._repository.create(perm_data)
            permissions.append(created_permission)
        
        return permissions