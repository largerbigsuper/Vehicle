from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from .base import BusinessService
from ..core.exceptions import ValidationError
from ..repositories.user import UserRepository
from ..schemas.user import UserCreate, UserUpdate, UserProfileUpdate
from ..models import User
from ..core.auth.jwt_handler import jwt_handler

class UserService(BusinessService[User]):
    """用户服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self._repository = UserRepository(db)
    
    def get_repository(self):
        return self._repository
    
    async def get_users_paginated(
        self,
        page: int = 1,
        size: int = 20,
        search: Optional[str] = None,
        is_active: Optional[bool] = None
    ) -> Tuple[List[User], int]:
        """分页获取用户列表"""
        skip = (page - 1) * size
        return await self._repository.get_users_paginated(
            skip=skip,
            limit=size,
            search=search,
            is_active=is_active
        )
    
    async def create_user(self, user_data: UserCreate) -> User:
        """创建用户"""
        # 检查用户名是否已存在
        existing_user = await self._repository.get_by_username(user_data.username)
        if existing_user:
            raise ValidationError(f"用户名 {user_data.username} 已存在")
        
        # 检查邮箱是否已存在
        if user_data.email:
            existing_email = await self._repository.get_by_email(user_data.email)
            if existing_email:
                raise ValidationError(f"邮箱 {user_data.email} 已存在")
        
        # 创建用户对象
        user_dict = user_data.model_dump(exclude={'roles'})
        if 'password' in user_dict:
            # 加密密码
            user_dict['password_hash'] = jwt_handler.get_password_hash(user_dict.pop('password'))
        
        # 获取默认角色
        default_role = user_data.roles[0] if user_data.roles else 'user'
        
        # 使用专门的方法创建用户并分配角色
        created_user = await self._repository.create_user_with_role(user_dict, default_role)
        
        # 分配其他角色
        if user_data.roles and len(user_data.roles) > 1:
            for role_name in user_data.roles[1:]:
                await self._repository.assign_role(created_user.id, role_name)
        
        return created_user
    
    async def update_user(self, user_id: int, user_data: UserUpdate) -> Optional[User]:
        """更新用户"""
        user = await self._repository.get_by_id(user_id)
        if not user:
            return None
        
        # 检查用户名冲突
        if user_data.username and user_data.username != user.username:
            existing_user = await self._repository.get_by_username(user_data.username)
            if existing_user:
                raise HTTPException(status_code=400, detail="用户名已存在")
        
        # 检查邮箱冲突
        if user_data.email and user_data.email != user.email:
            existing_email = await self._repository.get_by_email(user_data.email)
            if existing_email:
                raise HTTPException(status_code=400, detail="邮箱已存在")
        
        # 更新用户信息
        update_dict = user_data.model_dump(exclude_unset=True)
        if 'password' in update_dict:
            # 加密新密码
            update_dict['password_hash'] = jwt_handler.get_password_hash(update_dict.pop('password'))
        
        return await self._repository.update(user_id, update_dict)
    
    async def delete_user(self, user_id: int) -> bool:
        """删除用户"""
        return await self._repository.delete(user_id)
    
    async def activate_user(self, user_id: int) -> bool:
        """激活用户"""
        user = await self._repository.get_by_id(user_id)
        if not user:
            return False
        
        if not user.is_active:
            await self._repository.update(user_id, {"is_active": True})
        
        return True
    
    async def deactivate_user(self, user_id: int) -> bool:
        """停用用户"""
        user = await self._repository.get_by_id(user_id)
        if not user:
            return False
        
        if user.is_active:
            await self._repository.update(user_id, {"is_active": False})
        
        return True
    
    async def get_user_roles(self, user_id: int) -> List[str]:
        """获取用户角色"""
        return await self._repository.get_user_roles(user_id)
    
    async def assign_role(self, user_id: int, role_name: str) -> bool:
        """分配角色"""
        return await self._repository.assign_role(user_id, role_name)
    
    async def remove_role(self, user_id: int, role_name: str) -> bool:
        """移除角色"""
        return await self._repository.remove_role(user_id, role_name)
    
    async def update_profile(self, user_id: int, profile_data: UserProfileUpdate) -> Optional[User]:
        """更新个人资料"""
        user = await self._repository.get_by_id(user_id)
        if not user:
            return None
        
        # 检查邮箱冲突
        if profile_data.email and profile_data.email != user.email:
            existing_email = await self._repository.get_by_email(profile_data.email)
            if existing_email:
                raise HTTPException(status_code=400, detail="邮箱已存在")
        
        # 更新个人资料
        update_dict = profile_data.model_dump(exclude_unset=True)
        return await self._repository.update(user_id, update_dict)