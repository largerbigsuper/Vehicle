# 标准库
from typing import Optional

# 第三方库
from fastapi import APIRouter, Depends, HTTPException, Query, Request

# 本地应用
from ...models.user import User
from ...services.role import RoleService
from ...core.auth.decorators import require_permission
from ...core.handlers.response_wrapper import api_response, paginated_api_response
from ...core.dependencies import get_role_service
from ...schemas.role import RoleCreate, RoleUpdate, RoleResponse
from ...core.responses import SuccessResponse, PaginatedResponse
from ...schemas.permission import PermissionsResponse
from ...core.exceptions import ResourceNotFoundException, ValidationException

router = APIRouter(prefix="/roles")

@router.get("/", response_model=PaginatedResponse[RoleResponse])
@paginated_api_response("获取角色列表成功")
async def get_roles(
    request: Request,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(require_permission(["role:read"])),
    service: RoleService = Depends(get_role_service)
):
    """获取角色列表（需要权限）"""
    roles, total = await service.get_roles_paginated(
        page=page,
        size=size,
        search=search,
        is_active=is_active
    )
    
    return {
        "items": [
            {
                **RoleResponse.model_validate(role).model_dump(),
                "permissions": [perm.code for perm in role.permissions] if role.permissions else []
            }
            for role in roles
        ],
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{role_id}", response_model=SuccessResponse[RoleResponse])
@api_response("获取角色详情成功")
async def get_role(
    role_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["role:read"])),
    service: RoleService = Depends(get_role_service)
):
    """获取角色详情（需要权限）"""
    role = await service.get_by_id(role_id)
    if not role:
        raise ResourceNotFoundException("角色", role_id)
    
    role_data = RoleResponse.model_validate(role).model_dump()
    role_data["permissions"] = [perm.code for perm in role.permissions] if role.permissions else []
    return role_data

@router.post("/", response_model=SuccessResponse[RoleResponse])
@api_response("创建角色成功")
async def create_role(
    role_data: RoleCreate,
    request: Request,
    current_user: User = Depends(require_permission(["role:create"])),
    service: RoleService = Depends(get_role_service)
):
    """创建角色（需要权限）"""
    role = await service.create_role(role_data)
    response_data = RoleResponse.model_validate(role).model_dump()
    response_data["permissions"] = [perm.code for perm in role.permissions] if role.permissions else []
    return response_data

@router.put("/{role_id}", response_model=SuccessResponse[RoleResponse])
@api_response("更新角色成功")
async def update_role(
    role_id: int,
    role_data: RoleUpdate,
    request: Request,
    current_user: User = Depends(require_permission(["role:update"])),
    service: RoleService = Depends(get_role_service)
):
    """更新角色（需要权限）"""
    role = await service.update_role(role_id, role_data)
    if not role:
        raise ResourceNotFoundException("角色", role_id)
    
    response_data = RoleResponse.model_validate(role).model_dump()
    response_data["permissions"] = [perm.code for perm in role.permissions] if role.permissions else []
    return response_data

@router.delete("/{role_id}", response_model=SuccessResponse[None])
@api_response("删除角色成功")
async def delete_role(
    role_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["role:delete"])),
    service: RoleService = Depends(get_role_service)
):
    """删除角色（需要权限）"""
    
    # 检查是否为系统角色
    role = await service.get_by_id(role_id)
    if role and role.is_system:
        raise ValidationException("不能删除系统角色")
    
    success = await service.delete_role(role_id)
    if not success:
        raise ResourceNotFoundException("角色", role_id)
    
    return None

@router.get("/{role_id}/permissions", response_model=SuccessResponse[PermissionsResponse])
@api_response("获取角色权限成功")
async def get_role_permissions(
    role_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["role:read"])),
    service: RoleService = Depends(get_role_service)
):
    """获取角色权限（需要权限）"""
    permissions = await service.get_role_permissions(role_id)
    return PermissionsResponse(permissions=permissions).model_dump()

@router.post("/{role_id}/permissions", response_model=SuccessResponse[None])
@api_response("分配权限成功")
async def assign_permissions(
    role_id: int,
    permission_codes: list[str],
    request: Request,
    current_user: User = Depends(require_permission(["role:assign"])),
    service: RoleService = Depends(get_role_service)
):
    """分配权限给角色（需要权限）"""
    success = await service.assign_permissions(role_id, permission_codes)
    if not success:
        raise ResourceNotFoundException("角色", role_id)
    
    return None

@router.delete("/{role_id}/permissions", response_model=SuccessResponse[None])
@api_response("移除权限成功")
async def remove_permissions(
    role_id: int,
    permission_codes: list[str],
    request: Request,
    current_user: User = Depends(require_permission(["role:assign"])),
    service: RoleService = Depends(get_role_service)
):
    """移除角色权限（需要权限）"""
    success = await service.remove_permissions(role_id, permission_codes)
    if not success:
        raise ResourceNotFoundException("角色", role_id)
    
    return None