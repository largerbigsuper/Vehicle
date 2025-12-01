# 标准库
from typing import Optional, List

# 第三方库
from fastapi import APIRouter, Depends, HTTPException, Query, Request

# 本地应用
from ...models.user import User
from ...core.auth.decorators import get_current_active_user, require_permission
from ...core.handlers.response_wrapper import api_response, paginated_api_response
from ...core.dependencies.dependencies import get_user_service
from ...schemas.user import UserCreate, UserUpdate, UserResponse, UserProfileUpdate, UserStatusUpdate
from ...schemas.role import RolesResponse
from ...core.responses import SuccessResponse, PaginatedResponse
from ...services.user import UserService
from ...core.exceptions import ResourceNotFoundException, ValidationException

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
    service: UserService = Depends(get_user_service)
):
    """获取用户列表（需要权限）"""
    users, total = await service.get_users_paginated(
        page=page,
        size=size,
        search=search,
        is_active=is_active
    )
    
    user_items = []
    for user in users:
        user_data = {
            "id": user.id,
            "username": user.username,
            "nickname": user.nickname,
            "email": user.email,
            "phone": user.phone,
            "avatar": user.avatar,
            "is_active": user.is_active,
            "is_verified": user.is_verified,
            "created_at": user.created_at,
            "updated_at": user.updated_at,
            "last_login_date": user.last_login_date,
            "roles": [role.name for role in user.roles] if user.roles else [],
            "role_names": [role.display_name for role in user.roles] if user.roles else []
        }
        user_items.append(user_data)
    
    return {
        "items": user_items,
        "total": total,
        "page": page,
        "size": size
    }

# 个人中心相关接口（必须在/{user_id}之前）
@router.get("/me", response_model=SuccessResponse[UserResponse])
@api_response("获取个人信息成功")
async def get_my_profile(
    request: Request,
    current_user: User = Depends(get_current_active_user),
    service: UserService = Depends(get_user_service)
):
    """获取当前用户个人信息"""
    user_data = {
        "id": current_user.id,
        "username": current_user.username,
        "nickname": current_user.nickname,
        "avatar": current_user.avatar,
        "email": current_user.email,
        "phone": current_user.phone,
        "is_active": current_user.is_active,
        "is_verified": current_user.is_verified,
        "created_at": current_user.created_at,
        "updated_at": current_user.updated_at,
        "last_login_date": current_user.last_login_date,
        "roles": [role.name for role in current_user.roles] if current_user.roles else []
    }
    return user_data

@router.put("/me", response_model=SuccessResponse[UserResponse])
@api_response("更新个人信息成功")
async def update_my_profile(
    profile_data: UserProfileUpdate,
    request: Request,
    current_user: User = Depends(get_current_active_user),
    service: UserService = Depends(get_user_service)
):
    """更新当前用户个人信息"""
    user = await service.update_profile(current_user.id, profile_data)
    if not user:
        raise ResourceNotFoundException("用户", current_user.id)
    
    user_data = {
        "id": user.id,
        "username": user.username,
        "nickname": user.nickname,
        "avatar": user.avatar,
        "email": user.email,
        "phone": user.phone,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
        "last_login_date": user.last_login_date,
        "roles": [role.name for role in user.roles] if user.roles else []
    }
    return user_data

@router.get("/{user_id}", response_model=SuccessResponse[UserResponse])
@api_response("获取用户详情成功")
async def get_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:read"])),
    service: UserService = Depends(get_user_service)
):
    """获取用户详情（需要权限）"""
    user = await service.get_by_id(user_id)
    if not user:
        raise ResourceNotFoundException("用户", user_id)
    
    user_data = {
        "id": user.id,
        "username": user.username,
        "nickname": user.nickname,
        "email": user.email,
        "phone": user.phone,
        "avatar": user.avatar,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
        "last_login_date": user.last_login_date,
        "roles": [role.name for role in user.roles] if user.roles else [],
        "role_names": [role.display_name for role in user.roles] if user.roles else []
    }
    return user_data

@router.post("/", response_model=SuccessResponse[UserResponse])
@api_response("创建用户成功")
async def create_user(
    user_data: UserCreate,
    request: Request,
    current_user: User = Depends(require_permission(["user:create"])),
    service: UserService = Depends(get_user_service)
):
    """创建用户（需要权限）"""
    user = await service.create_user(user_data)
    user_response = {
        "id": user.id,
        "username": user.username,
        "nickname": user.nickname,
        "email": user.email,
        "phone": user.phone,
        "avatar": user.avatar,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
        "last_login_date": user.last_login_date,
        "roles": [role.name for role in user.roles] if user.roles else [],
        "role_names": [role.display_name for role in user.roles] if user.roles else []
    }
    return user_response

@router.put("/{user_id}", response_model=SuccessResponse[UserResponse])
@api_response("更新用户成功")
async def update_user(
    user_id: int,
    user_data: UserUpdate,
    request: Request,
    current_user: User = Depends(require_permission(["user:update"])),
    service: UserService = Depends(get_user_service)
):
    """更新用户（需要权限）"""
    user = await service.update_user(user_id, user_data)
    if not user:
        raise ResourceNotFoundException("用户", user_id)
    
    user_response = {
        "id": user.id,
        "username": user.username,
        "nickname": user.nickname,
        "email": user.email,
        "phone": user.phone,
        "avatar": user.avatar,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
        "last_login_date": user.last_login_date,
        "roles": [role.name for role in user.roles] if user.roles else [],
        "role_names": [role.display_name for role in user.roles] if user.roles else []
    }
    return user_response

@router.delete("/{user_id}", response_model=SuccessResponse[None])
@api_response("删除用户成功")
async def delete_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:delete"])),
    service: UserService = Depends(get_user_service)
):
    """删除用户（需要权限）"""
    if user_id == current_user.id:
        raise ValidationException("不能删除自己")
    success = await service.delete_user(user_id)
    if not success:
        raise ResourceNotFoundException("用户", user_id)
    
    return None

@router.put("/{user_id}/activate", response_model=SuccessResponse[None])
@api_response("激活用户成功")
async def activate_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:update"])),
    service: UserService = Depends(get_user_service)
):
    """激活用户（需要权限）"""
    success = await service.activate_user(user_id)
    if not success:
        raise ResourceNotFoundException("用户", user_id)
    
    return None

@router.put("/{user_id}/deactivate", response_model=SuccessResponse[None])
@api_response("停用用户成功")
async def deactivate_user(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:update"])),
    service: UserService = Depends(get_user_service)
):
    """停用用户（需要权限）"""
    if user_id == current_user.id:
        raise ValidationException("不能停用自己")
    success = await service.deactivate_user(user_id)
    if not success:
        raise ResourceNotFoundException("用户", user_id)
    
    return None

@router.get("/{user_id}/roles", response_model=SuccessResponse[RolesResponse])
@api_response("获取用户角色成功")
async def get_user_roles(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["user:read"])),
    service: UserService = Depends(get_user_service)
):
    """获取用户角色（需要权限）"""
    roles = await service.get_user_roles(user_id)
    return RolesResponse(roles=roles).model_dump()

@router.post("/{user_id}/roles/{role_name}", response_model=SuccessResponse[None])
@api_response("分配角色成功")
async def assign_role(
    user_id: int,
    role_name: str,
    request: Request,
    current_user: User = Depends(require_permission(["user:manage"])),
    service: UserService = Depends(get_user_service)
):
    """分配角色（需要权限）"""
    success = await service.assign_role(user_id, role_name)
    if not success:
        raise ResourceNotFoundException("用户或角色")
    
    return None

@router.delete("/{user_id}/roles/{role_name}", response_model=SuccessResponse[None])
@api_response("移除角色成功")
async def remove_role(
    user_id: int,
    role_name: str,
    request: Request,
    current_user: User = Depends(require_permission(["user:manage"])),
    service: UserService = Depends(get_user_service)
):
    """移除角色（需要权限）"""
    success = await service.remove_role(user_id, role_name)
    if not success:
        raise ResourceNotFoundException("用户或角色")
    
    return None

@router.put("/{user_id}/status", response_model=SuccessResponse[None])
@api_response("更新用户状态成功")
async def update_user_status(
    user_id: int,
    status_data: UserStatusUpdate,
    request: Request,
    current_user: User = Depends(require_permission(["user:update"])),
    service: UserService = Depends(get_user_service)
):
    """更新用户状态（需要权限）"""
    if user_id == current_user.id and status_data.status == 'inactive':
        raise ValidationException("不能禁用自己")
    
    if status_data.status == 'active':
        success = await service.activate_user(user_id)
    elif status_data.status == 'inactive':
        success = await service.deactivate_user(user_id)
    else:
        raise ValidationException("无效的状态值")
    
    if not success:
        raise ResourceNotFoundException("用户", user_id)
    
    return None