from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from ..database import get_async_db
from ..core.auth.decorators import require_permission
from ..core.response_wrapper import api_response, paginated_api_response
from ..services.permission import PermissionService
from ..schemas.permission import PermissionCreate, PermissionUpdate, PermissionResponse, PermissionsResponse, ResourcesResponse, ActionsResponse
from ..schemas.responses import SuccessResponse, PaginatedResponse
from ..models import User

router = APIRouter(prefix="/permissions")

@router.get("/", response_model=PaginatedResponse[PermissionResponse])
@paginated_api_response("获取权限列表成功")
async def get_permissions(
    request: Request,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    resource: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    current_user: User = Depends(require_permission(["permission:read"])),
    db: AsyncSession = Depends(get_async_db)
):
    """获取权限列表（需要权限）"""
    service = PermissionService(db)
    permissions, total = await service.get_permissions_paginated(
        page=page,
        size=size,
        search=search,
        resource=resource,
        action=action
    )
    
    return {
        "items": [PermissionResponse.model_validate(perm) for perm in permissions],
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{permission_id}", response_model=SuccessResponse[PermissionResponse])
@api_response("获取权限详情成功")
async def get_permission(
    permission_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["permission:read"])),
    db: AsyncSession = Depends(get_async_db)
):
    """获取权限详情（需要权限）"""
    service = PermissionService(db)
    permission = await service.get_by_id(permission_id)
    if not permission:
        raise HTTPException(status_code=404, detail="权限不存在")
    
    return PermissionResponse.model_validate(permission)

@router.post("/", response_model=SuccessResponse[PermissionResponse])
@api_response("创建权限成功")
async def create_permission(
    permission_data: PermissionCreate,
    request: Request,
    current_user: User = Depends(require_permission(["permission:create"])),
    db: AsyncSession = Depends(get_async_db)
):
    """创建权限（需要权限）"""
    service = PermissionService(db)
    permission = await service.create_permission(permission_data)
    return PermissionResponse.model_validate(permission)

@router.put("/{permission_id}", response_model=SuccessResponse[PermissionResponse])
@api_response("更新权限成功")
async def update_permission(
    permission_id: int,
    permission_data: PermissionUpdate,
    request: Request,
    current_user: User = Depends(require_permission(["permission:update"])),
    db: AsyncSession = Depends(get_async_db)
):
    """更新权限（需要权限）"""
    service = PermissionService(db)
    permission = await service.update_permission(permission_id, permission_data)
    if not permission:
        raise HTTPException(status_code=404, detail="权限不存在")
    
    return PermissionResponse.model_validate(permission)

@router.delete("/{permission_id}", response_model=SuccessResponse[None])
@api_response("删除权限成功")
async def delete_permission(
    permission_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["permission:delete"])),
    db: AsyncSession = Depends(get_async_db)
):
    """删除权限（需要权限）"""
    service = PermissionService(db)
    success = await service.delete_permission(permission_id)
    if not success:
        raise HTTPException(status_code=404, detail="权限不存在")
    
    return None

@router.get("/resources/", response_model=SuccessResponse[ResourcesResponse])
@api_response("获取资源列表成功")
async def get_resources(
    request: Request,
    current_user: User = Depends(require_permission(["permission:read"])),
    db: AsyncSession = Depends(get_async_db)
):
    """获取所有资源类型（需要权限）"""
    service = PermissionService(db)
    resources = await service.get_all_resources()
    return ResourcesResponse(resources=resources).model_dump()

@router.get("/actions/", response_model=SuccessResponse[ActionsResponse])
@api_response("获取操作列表成功")
async def get_actions(
    request: Request,
    current_user: User = Depends(require_permission(["permission:read"])),
    db: AsyncSession = Depends(get_async_db)
):
    """获取所有操作类型（需要权限）"""
    service = PermissionService(db)
    actions = await service.get_all_actions()
    return ActionsResponse(actions=actions).model_dump()