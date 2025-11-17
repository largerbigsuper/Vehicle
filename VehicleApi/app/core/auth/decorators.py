from functools import wraps
from typing import List, Union, Callable, Any
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_async_db
from app.models.user import User
from .jwt_handler import jwt_handler
from .rbac import RBACManager

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_async_db)
) -> User:
    """获取当前用户"""
    # 验证访问令牌
    payload = jwt_handler.verify_token(credentials.credentials, "access")
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 获取用户ID
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 查询用户并预加载roles
    result = await db.execute(
        select(User)
        .options(selectinload(User.roles))
        .where(User.id == int(user_id))
    )
    user = result.scalar_one_or_none()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """获取当前活跃用户"""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    return current_user

def require_permission(permissions: Union[str, List[str]]):
    """检查具体权限的依赖函数"""
    if isinstance(permissions, str):
        permissions = [permissions]
    
    async def _check_permissions(
        current_user: User = Depends(get_current_active_user),
        db: AsyncSession = Depends(get_async_db)
    ) -> User:
        rbac = RBACManager(db)
        
        # 检查是否拥有所有所需权限
        for permission in permissions:
            if not await rbac.check_permission(current_user.id, permission):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Insufficient permissions. Required: {permission}"
                )
        
        return current_user
    
    return _check_permissions

def check_roles(required_roles: Union[str, List[str]]):
    """检查角色权限的依赖函数"""
    if isinstance(required_roles, str):
        required_roles = [required_roles]
    
    async def _check_roles(
        current_user: User = Depends(get_current_active_user),
        db: AsyncSession = Depends(get_async_db)
    ) -> User:
        rbac = RBACManager(db)
        user_roles = await rbac.get_user_roles(current_user.id)
        
        # 检查是否拥有任一所需角色
        if not any(role in user_roles for role in required_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Insufficient permissions. Required roles: {required_roles}"
            )
        
        return current_user
    
    return _check_roles

def check_permissions(required_permissions: Union[str, List[str]]):
    """检查具体权限的依赖函数"""
    if isinstance(required_permissions, str):
        required_permissions = [required_permissions]
    
    async def _check_permissions(
        current_user: User = Depends(get_current_active_user),
        db: AsyncSession = Depends(get_async_db)
    ) -> User:
        rbac = RBACManager(db)
        
        # 检查是否拥有所有所需权限
        for permission in required_permissions:
            if not await rbac.check_permission(current_user.id, permission):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Insufficient permissions. Required: {permission}"
                )
        
        return current_user
    
    return _check_permissions

def check_resource_permission(resource: str, action: str):
    """检查资源权限的依赖函数"""
    async def _check_resource_permission(
        current_user: User = Depends(get_current_active_user),
        db: AsyncSession = Depends(get_async_db)
    ) -> User:
        rbac = RBACManager(db)
        
        if not await rbac.check_resource_permission(current_user.id, resource, action):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Insufficient permissions for {action} on {resource}"
            )
        
        return current_user
    
    return _check_resource_permission

# 管理员权限检查
async def require_admin(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_async_db)
) -> User:
    """要求管理员权限"""
    rbac = RBACManager(db)
    if not await rbac.check_role(current_user.id, "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges required"
        )
    return current_user

# 超级管理员权限检查
async def require_superuser(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_async_db)
) -> User:
    """要求超级管理员权限"""
    rbac = RBACManager(db)
    if not await rbac.check_role(current_user.id, "superuser"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Superuser privileges required"
        )
    return current_user