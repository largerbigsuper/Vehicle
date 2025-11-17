from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from ..database import get_async_db
from ..core.auth.decorators import require_permission
from ..core.response_wrapper import api_response, paginated_api_response
from ..services.role import RoleService
from ..schemas.role import RoleCreate, RoleUpdate, RoleResponse
from ..schemas.responses import SuccessResponse, PaginatedResponse
from ..schemas.permission import PermissionsResponse
from ..models import User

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
    db: AsyncSession = Depends(get_async_db)
):
    """获取角色列表（需要权限）"""
    service = RoleService(db)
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
    db: AsyncSession = Depends(get_async_db)
):
    """获取角色详情（需要权限）"""
    service = RoleService(db)
    role = await service.get_by_id(role_id)
    if not role:
        raise HTTPException(status_code=404, detail="角色不存在")
    
    role_data = RoleResponse.model_validate(role).model_dump()
    role_data["permissions"] = [perm.code for perm in role.permissions] if role.permissions else []
    return role_data

@router.post("/", response_model=SuccessResponse[RoleResponse])
@api_response("创建角色成功")
async def create_role(
    role_data: RoleCreate,
    request: Request,
    current_user: User = Depends(require_permission(["role:create"])),
    db: AsyncSession = Depends(get_async_db)
):
    """创建角色（需要权限）"""
    service = RoleService(db)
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
    db: AsyncSession = Depends(get_async_db)
):
    """更新角色（需要权限）"""
    service = RoleService(db)
    role = await service.update_role(role_id, role_data)
    if not role:
        raise HTTPException(status_code=404, detail="角色不存在")
    
    response_data = RoleResponse.model_validate(role).model_dump()
    response_data["permissions"] = [perm.code for perm in role.permissions] if role.permissions else []
    return response_data

@router.delete("/{role_id}", response_model=SuccessResponse[None])
@api_response("删除角色成功")
async def delete_role(
    role_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["role:delete"])),
    db: AsyncSession = Depends(get_async_db)
):
    """删除角色（需要权限）"""
    service = RoleService(db)
    
    # 检查是否为系统角色
    role = await service.get_by_id(role_id)
    if role and role.is_system:
        raise HTTPException(status_code=400, detail="不能删除系统角色")
    
    success = await service.delete_role(role_id)
    if not success:
        raise HTTPException(status_code=404, detail="角色不存在")
    
    return None

@router.get("/{role_id}/permissions", response_model=SuccessResponse[PermissionsResponse])
@api_response("获取角色权限成功")
async def get_role_permissions(
    role_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["role:read"])),
    db: AsyncSession = Depends(get_async_db)
):
    """获取角色权限（需要权限）"""
    service = RoleService(db)
    permissions = await service.get_role_permissions(role_id)
    return PermissionsResponse(permissions=permissions).model_dump()

@router.post("/{role_id}/permissions", response_model=SuccessResponse[None])
@api_response("分配权限成功")
async def assign_permissions(
    role_id: int,
    permission_codes: list[str],
    request: Request,
    current_user: User = Depends(require_permission(["role:assign"])),
    db: AsyncSession = Depends(get_async_db)
):
    """分配权限给角色（需要权限）"""
    service = RoleService(db)
    success = await service.assign_permissions(role_id, permission_codes)
    if not success:
        raise HTTPException(status_code=404, detail="角色不存在")
    
    return None

@router.delete("/{role_id}/permissions", response_model=SuccessResponse[None])
@api_response("移除权限成功")
async def remove_permissions(
    role_id: int,
    permission_codes: list[str],
    request: Request,
    current_user: User = Depends(require_permission(["role:assign"])),
    db: AsyncSession = Depends(get_async_db)
):
    """移除角色权限（需要权限）"""
    service = RoleService(db)
    success = await service.remove_permissions(role_id, permission_codes)
    if not success:
        raise HTTPException(status_code=404, detail="角色不存在")
    
    return None