# 标准库
from typing import Optional

# 第三方库
from fastapi import APIRouter, Depends, HTTPException, Query, Request

# 本地应用
from ...models.user import User
from ...core.auth.decorators import require_permission
from ...core.handlers.response_wrapper import api_response, paginated_api_response
from ...core.dependencies import get_permission_service
from ...schemas.permission import PermissionCreate, PermissionUpdate, PermissionResponse, PermissionsResponse, ResourcesResponse, ActionsResponse
from ...core.responses import SuccessResponse, PaginatedResponse
from ...core.exceptions import ResourceNotFoundException

router = APIRouter(prefix="/permissions")

@router.get("/")
@api_response("获取权限列表成功")
async def get_permissions(
    request: Request,
    page: Optional[int] = Query(None, ge=1),
    size: Optional[int] = Query(None, ge=1, le=100),
    search: Optional[str] = Query(None),
    resource: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    current_user: User = Depends(require_permission(["permission:read"])),
    service = Depends(get_permission_service)
):
    """获取权限列表（需要权限）"""
    if page is not None and size is not None:
        # 分页查询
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
    else:
        # 获取全部权限
        permissions = await service.get_all_permissions(
            search=search,
            resource=resource,
            action=action
        )
        return [PermissionResponse.model_validate(perm) for perm in permissions]

@router.get("/{permission_id}", response_model=SuccessResponse[PermissionResponse])
@api_response("获取权限详情成功")
async def get_permission(
    permission_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["permission:read"])),
    service = Depends(get_permission_service)
):
    """获取权限详情（需要权限）"""
    permission = await service.get_by_id(permission_id)
    if not permission:
        raise ResourceNotFoundException("权限", permission_id)
    
    return PermissionResponse.model_validate(permission)

@router.post("/", response_model=SuccessResponse[PermissionResponse])
@api_response("创建权限成功")
async def create_permission(
    permission_data: PermissionCreate,
    request: Request,
    current_user: User = Depends(require_permission(["permission:create"])),
    service = Depends(get_permission_service)
):
    """创建权限（需要权限）"""
    permission = await service.create_permission(permission_data)
    return PermissionResponse.model_validate(permission)

@router.post("/batch", response_model=SuccessResponse[PermissionsResponse])
@api_response("批量创建权限成功")
async def create_permissions_batch(
    permissions_data: dict,
    request: Request,
    current_user: User = Depends(require_permission(["permission:create"])),
    service = Depends(get_permission_service)
):
    """批量创建权限（需要权限）"""
    permissions_list = permissions_data.get("permissions", [])
    permissions = await service.create_permissions_batch(permissions_list)
    return PermissionsResponse(permissions=[PermissionResponse.model_validate(perm) for perm in permissions]).model_dump()

@router.put("/{permission_id}", response_model=SuccessResponse[PermissionResponse])
@api_response("更新权限成功")
async def update_permission(
    permission_id: int,
    permission_data: PermissionUpdate,
    request: Request,
    current_user: User = Depends(require_permission(["permission:update"])),
    service = Depends(get_permission_service)
):
    """更新权限（需要权限）"""
    permission = await service.update_permission(permission_id, permission_data)
    if not permission:
        raise ResourceNotFoundException("权限", permission_id)
    
    return PermissionResponse.model_validate(permission)

@router.delete("/{permission_id}", response_model=SuccessResponse[None])
@api_response("删除权限成功")
async def delete_permission(
    permission_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["permission:delete"])),
    service = Depends(get_permission_service)
):
    """删除权限（需要权限）"""
    success = await service.delete_permission(permission_id)
    if not success:
        raise ResourceNotFoundException("权限", permission_id)
    
    return None

@router.get("/resources/", response_model=SuccessResponse[ResourcesResponse])
@api_response("获取资源列表成功")
async def get_resources(
    request: Request,
    current_user: User = Depends(require_permission(["permission:read"])),
    service = Depends(get_permission_service)
):
    """获取所有资源类型（需要权限）"""
    resources = await service.get_all_resources()
    return ResourcesResponse(resources=resources).model_dump()

@router.get("/actions/", response_model=SuccessResponse[ActionsResponse])
@api_response("获取操作列表成功")
async def get_actions(
    request: Request,
    current_user: User = Depends(require_permission(["permission:read"])),
    service = Depends(get_permission_service)
):
    """获取所有操作类型（需要权限）"""
    actions = await service.get_all_actions()
    return ActionsResponse(actions=actions).model_dump()