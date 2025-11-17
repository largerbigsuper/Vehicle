from typing import List, Optional, Set
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.models.user import User
from app.models.role import Role
from app.models.permission import Permission

class RBACManager:
    """RBAC权限管理器"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def check_permission(self, user_id: int, permission_code: str) -> bool:
        """检查用户是否拥有指定权限"""
        result = await self.db.execute(
            select(User).options(
                selectinload(User.roles).selectinload(Role.permissions)
            ).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            return False
        
        return user.has_permission(permission_code)
    
    async def check_role(self, user_id: int, role_name: str) -> bool:
        """检查用户是否拥有指定角色"""
        result = await self.db.execute(
            select(User).options(
                selectinload(User.roles)
            ).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            return False
        
        return user.has_role(role_name)
    
    async def get_user_permissions(self, user_id: int) -> List[str]:
        """获取用户所有权限"""
        result = await self.db.execute(
            select(User).options(
                selectinload(User.roles).selectinload(Role.permissions)
            ).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            return []
        
        return user.get_permissions()
    
    async def get_user_roles(self, user_id: int) -> List[str]:
        """获取用户所有角色"""
        result = await self.db.execute(
            select(User).options(
                selectinload(User.roles)
            ).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            return []
        
        return [role.name for role in user.roles if role.is_active]
    
    async def assign_role(self, user_id: int, role_name: str) -> bool:
        """为用户分配角色"""
        user_result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = user_result.scalar_one_or_none()
        
        role_result = await self.db.execute(
            select(Role).where(Role.name == role_name, Role.is_active == True)
        )
        role = role_result.scalar_one_or_none()
        
        if not user or not role:
            return False
        
        if not user.has_role(role_name):
            user.roles.append(role)
            await self.db.commit()
        
        return True
    
    async def remove_role(self, user_id: int, role_name: str) -> bool:
        """移除用户角色"""
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if not user:
            return False
        
        user.roles = [role for role in user.roles if role.name != role_name]
        await self.db.commit()
        return True
    
    async def create_role(self, name: str, display_name: str, description: str = None, 
                   permission_codes: List[str] = None) -> Optional[Role]:
        """创建角色"""
        # 检查角色是否已存在
        result = await self.db.execute(
            select(Role).where(Role.name == name)
        )
        existing_role = result.scalar_one_or_none()
        if existing_role:
            return None
        
        # 创建角色
        role = Role(
            name=name,
            display_name=display_name,
            description=description
        )
        
        # 分配权限
        if permission_codes:
            perm_result = await self.db.execute(
                select(Permission).where(
                    Permission.code.in_(permission_codes),
                    Permission.is_active == True
                )
            )
            permissions = perm_result.scalars().all()
            role.permissions = permissions
        
        self.db.add(role)
        await self.db.commit()
        await self.db.refresh(role)
        
        return role
    
    async def create_permission(self, code: str, name: str, resource: str, action: str, 
                         description: str = None) -> Optional[Permission]:
        """创建权限"""
        # 检查权限是否已存在
        result = await self.db.execute(
            select(Permission).where(Permission.code == code)
        )
        existing_perm = result.scalar_one_or_none()
        if existing_perm:
            return None
        
        permission = Permission(
            code=code,
            name=name,
            resource=resource,
            action=action,
            description=description
        )
        
        self.db.add(permission)
        await self.db.commit()
        await self.db.refresh(permission)
        
        return permission
    
    async def assign_permission_to_role(self, role_name: str, permission_code: str) -> bool:
        """为角色分配权限"""
        role_result = await self.db.execute(
            select(Role).where(Role.name == role_name, Role.is_active == True)
        )
        role = role_result.scalar_one_or_none()
        
        perm_result = await self.db.execute(
            select(Permission).where(
                Permission.code == permission_code, 
                Permission.is_active == True
            )
        )
        permission = perm_result.scalar_one_or_none()
        
        if not role or not permission:
            return False
        
        if permission not in role.permissions:
            role.permissions.append(permission)
            await self.db.commit()
        
        return True
    
    async def remove_permission_from_role(self, role_name: str, permission_code: str) -> bool:
        """从角色移除权限"""
        result = await self.db.execute(
            select(Role).where(Role.name == role_name)
        )
        role = result.scalar_one_or_none()
        if not role:
            return False
        
        role.permissions = [perm for perm in role.permissions if perm.code != permission_code]
        await self.db.commit()
        return True
    
    async def get_resource_permissions(self, resource: str) -> List[Permission]:
        """获取资源的所有权限"""
        result = await self.db.execute(
            select(Permission).where(
                Permission.resource == resource,
                Permission.is_active == True
            )
        )
        return result.scalars().all()
    
    async def check_resource_permission(self, user_id: int, resource: str, action: str) -> bool:
        """检查用户对资源的操作权限"""
        permission_code = f"{resource}:{action}"
        return await self.check_permission(user_id, permission_code)