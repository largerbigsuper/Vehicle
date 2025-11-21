from typing import List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from sqlalchemy.orm import selectinload
from .base import BaseRepository
from ..models import User, Role

class UserRepository(BaseRepository[User]):
    """用户仓储"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db, User)
    
    async def get_by_id(self, user_id: int) -> Optional[User]:
        """根据ID获取用户（预加载角色）"""
        result = await self.db.execute(
            select(User).where(User.id == user_id)
            .options(selectinload(User.roles).selectinload(Role.permissions))
        )
        return result.scalar_one_or_none()
    
    async def get_by_username(self, username: str) -> Optional[User]:
        """根据用户名获取用户"""
        result = await self.db.execute(
            select(User).where(User.username == username)
            .options(selectinload(User.roles))
        )
        return result.scalar_one_or_none()
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """根据邮箱获取用户"""
        result = await self.db.execute(
            select(User).where(User.email == email)
            .options(selectinload(User.roles))
        )
        return result.scalar_one_or_none()
    
    async def get_users_paginated(
        self, 
        skip: int = 0, 
        limit: int = 100,
        search: Optional[str] = None,
        is_active: Optional[bool] = None
    ) -> Tuple[List[User], int]:
        """分页获取用户列表"""
        query = select(User).options(selectinload(User.roles))
        count_query = select(func.count(User.id))
        
        # 搜索条件
        if search:
            search_filter = or_(
                User.username.contains(search),
                User.email.contains(search)
            )
            query = query.where(search_filter)
            count_query = count_query.where(search_filter)
        
        # 状态过滤
        if is_active is not None:
            query = query.where(User.is_active == is_active)
            count_query = count_query.where(User.is_active == is_active)
        
        # 获取总数
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # 获取分页数据
        query = query.order_by(User.created_at.desc()).offset(skip).limit(limit)
        result = await self.db.execute(query)
        users = list(result.scalars().all())
        
        return users, total
    
    async def get_user_roles(self, user_id: int) -> List[str]:
        """获取用户角色列表"""
        result = await self.db.execute(
            select(User).where(User.id == user_id)
            .options(selectinload(User.roles))
        )
        user = result.scalar_one_or_none()
        if not user:
            return []
        
        return [role.name for role in user.roles]
    
    async def assign_role(self, user_id: int, role_name: str) -> bool:
        """分配角色给用户"""
        from ..models.role import user_roles
        
        # 获取角色ID
        role_result = await self.db.execute(
            select(Role.id).where(Role.name == role_name)
        )
        role_id = role_result.scalar_one_or_none()
        if not role_id:
            return False
        
        # 检查是否已有该角色
        existing = await self.db.execute(
            select(user_roles).where(
                (user_roles.c.user_id == user_id) & 
                (user_roles.c.role_id == role_id)
            )
        )
        if existing.first():
            return True
        
        # 添加角色关联
        await self.db.execute(
            user_roles.insert().values(user_id=user_id, role_id=role_id)
        )
        await self.db.commit()
        return True
    
    async def remove_role(self, user_id: int, role_name: str) -> bool:
        """移除用户角色"""
        user_result = await self.db.execute(
            select(User).where(User.id == user_id)
            .options(selectinload(User.roles))
        )
        user = user_result.scalar_one_or_none()
        if not user:
            return False
        
        # 查找并移除角色
        for role in user.roles:
            if role.name == role_name:
                user.roles.remove(role)
                await self.db.commit()
                return True
        
        return False
    
    async def get_by_username_with_roles(self, username: str) -> Optional[User]:
        """根据用户名获取用户（预加载角色和权限）"""
        result = await self.db.execute(
            select(User).where(User.username == username)
            .options(
                selectinload(User.roles).selectinload(Role.permissions)
            )
        )
        return result.scalar_one_or_none()
    
    async def create_user_with_role(self, user_data: dict, role_name: str) -> User:
        """创建用户并分配角色"""
        # 创建用户
        user = User(**user_data)
        self.db.add(user)
        await self.db.flush()  # 获取用户ID
        
        # 分配默认角色
        role_result = await self.db.execute(
            select(Role).where(Role.name == role_name)
        )
        default_role = role_result.scalar_one_or_none()
        if default_role:
            from ..models.role import user_roles
            await self.db.execute(
                user_roles.insert().values(user_id=user.id, role_id=default_role.id)
            )
        
        await self.db.commit()
        
        # 重新查询用户以获取完整的关系数据
        result = await self.db.execute(
            select(User).options(
                selectinload(User.roles)
            ).where(User.id == user.id)
        )
        return result.scalar_one()
    
    async def update_password(self, user_id: int, password_hash: str) -> bool:
        """更新用户密码"""
        user = await self.get_by_id(user_id)
        if not user:
            return False
        
        user.password_hash = password_hash
        return True