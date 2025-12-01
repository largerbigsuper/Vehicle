# 标准库
from typing import Optional

# 第三方库
from fastapi import APIRouter, Depends, Query, Request, HTTPException

# 本地应用
from ...core.auth.decorators import require_admin
from ...core.handlers.response_wrapper import api_response, paginated_api_response
from ...core.dependencies import get_maintenance_guide_service
from ...schemas.maintenance_guide import MaintenanceGuideCreate, MaintenanceGuideResponse
from ...core.responses import SuccessResponse, PaginatedResponse
from ...core.exceptions import ResourceNotFoundException

router = APIRouter(prefix="/maintenance")

@router.get("/", response_model=PaginatedResponse[MaintenanceGuideResponse])
@paginated_api_response("获取维护指南列表成功")
async def get_maintenance_guides(
    request: Request,
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    sort_by: str = Query("date", regex="^(date|views)$"),
    service = Depends(get_maintenance_guide_service)
):
    guides, total = await service.get_guides_paginated(
        page=page,
        size=size,
        category=category,
        sort_by=sort_by
    )
    
    return {
        "items": guides,
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{guide_id}", response_model=SuccessResponse[MaintenanceGuideResponse])
@api_response("获取维护指南详情成功")
async def get_maintenance_guide(
    guide_id: int, 
    request: Request,
    service = Depends(get_maintenance_guide_service)
):
    guide = await service.get_by_id(guide_id)
    if not guide:
        raise ResourceNotFoundException("维护指南", guide_id)
    return guide

@router.post("/", response_model=SuccessResponse[MaintenanceGuideResponse])
@api_response("创建维护指南成功")
async def create_maintenance_guide(
    guide_data: MaintenanceGuideCreate,
    request: Request,
    current_user = Depends(require_admin),
    service = Depends(get_maintenance_guide_service)
):
    return await service.create_with_validation(guide_data)

@router.get("/search/", response_model=PaginatedResponse[MaintenanceGuideResponse])
@paginated_api_response("搜索维护指南成功")
async def search_maintenance_guides(
    request: Request,
    q: str = Query(..., min_length=1),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    service = Depends(get_maintenance_guide_service)
):
    guides, total = await service.search_guides(
        keyword=q,
        page=page,
        size=size,
        category=category
    )
    
    return {
        "items": guides,
        "total": total,
        "page": page,
        "size": size
    }