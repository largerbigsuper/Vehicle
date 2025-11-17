from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, List
from ..database import get_async_db
from ..core.auth.decorators import get_current_active_user, require_permission
from ..core.response_wrapper import api_response, paginated_api_response
from ..services.user import UserService
from ..schemas.user import UserCreate, UserUpdate, UserResponse
from ..schemas.role import RolesResponse
from ..schemas.responses import SuccessResponse, PaginatedResponse
from ..models import User

router = APIRouter(prefix="/users")

@router.get("/", response_model=PaginatedResponse[UserResponse])
@paginated_api_response("获取用户列表成功")
async def get_users(
    request: Request,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(require_permission(["user:read"])),
    db: AsyncSession = Depends(get_async_db)
):
    """获取用户列表（需要权限）"""
    service = UserService(db)
    users, total = await service.get_users_paginated(
        page=page,
        size=size,
        search=search,
        is_active=is_active
    )
    
    return {
        "items": [UserResponse.model_validate(user) for user in users],
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{user_id}", response_model=SuccessResponse[UserResponse])
@api_response("获取用户详情成功")
async def get_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:read"])),
    db: AsyncSession = Depends(get_async_db)
):
    """获取用户详情（需要权限）"""
    service = UserService(db)
    user = await service.get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return UserResponse.model_validate(user)

@router.post("/", response_model=SuccessResponse[UserResponse])
@api_response("创建用户成功")
async def create_user(
    user_data: UserCreate,
    request: Request,
    current_user: User = Depends(require_permission(["user:create"])),
    db: AsyncSession = Depends(get_async_db)
):
    """创建用户（需要权限）"""
    service = UserService(db)
    user = await service.create_user(user_data)
    return UserResponse.model_validate(user)

@router.put("/{user_id}", response_model=SuccessResponse[UserResponse])
@api_response("更新用户成功")
async def update_user(
    user_id: int,
    user_data: UserUpdate,
    request: Request,
    current_user: User = Depends(require_permission(["user:update"])),
    db: AsyncSession = Depends(get_async_db)
):
    """更新用户（需要权限）"""
    service = UserService(db)
    user = await service.update_user(user_id, user_data)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return UserResponse.model_validate(user)

@router.delete("/{user_id}", response_model=SuccessResponse[None])
@api_response("删除用户成功")
async def delete_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:delete"])),
    db: AsyncSession = Depends(get_async_db)
):
    """删除用户（需要权限）"""
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="不能删除自己")
    
    service = UserService(db)
    success = await service.delete_user(user_id)
    if not success:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return None

@router.put("/{user_id}/activate", response_model=SuccessResponse[None])
@api_response("激活用户成功")
async def activate_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:update"])),
    db: AsyncSession = Depends(get_async_db)
):
    """激活用户（需要权限）"""
    service = UserService(db)
    success = await service.activate_user(user_id)
    if not success:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return None

@router.put("/{user_id}/deactivate", response_model=SuccessResponse[None])
@api_response("停用用户成功")
async def deactivate_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:update"])),
    db: AsyncSession = Depends(get_async_db)
):
    """停用用户（需要权限）"""
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="不能停用自己")
    
    service = UserService(db)
    success = await service.deactivate_user(user_id)
    if not success:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return None

@router.get("/{user_id}/roles", response_model=SuccessResponse[RolesResponse])
@api_response("获取用户角色成功")
async def get_user_roles(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:read"])),
    db: AsyncSession = Depends(get_async_db)
):
    """获取用户角色（需要权限）"""
    service = UserService(db)
    roles = await service.get_user_roles(user_id)
    return RolesResponse(roles=roles).model_dump()

@router.post("/{user_id}/roles/{role_name}", response_model=SuccessResponse[None])
@api_response("分配角色成功")
async def assign_role(
    user_id: int,
    role_name: str,
    request: Request,
    current_user: User = Depends(require_permission(["user:manage"])),
    db: AsyncSession = Depends(get_async_db)
):
    """分配角色（需要权限）"""
    service = UserService(db)
    success = await service.assign_role(user_id, role_name)
    if not success:
        raise HTTPException(status_code=404, detail="用户或角色不存在")
    
    return None

@router.delete("/{user_id}/roles/{role_name}", response_model=SuccessResponse[None])
@api_response("移除角色成功")
async def remove_role(
    user_id: int,
    role_name: str,
    request: Request,
    current_user: User = Depends(require_permission(["user:manage"])),
    db: AsyncSession = Depends(get_async_db)
):
    """移除角色（需要权限）"""
    service = UserService(db)
    success = await service.remove_role(user_id, role_name)
    if not success:
        raise HTTPException(status_code=404, detail="用户或角色不存在")
    
    return None