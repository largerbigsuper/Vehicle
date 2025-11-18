"""
品牌路由
"""
from typing import Optional, List
from fastapi import APIRouter, Depends, Query, Request

from ...models.user import User
from ...core.auth.decorators import require_permission
from ...core.response_wrapper import api_response, paginated_api_response
from ...dependencies import get_brand_service
from ...schemas.brand import BrandCreate, BrandUpdate, BrandResponse, BrandStatsResponse
from ...schemas.responses import SuccessResponse, PaginatedResponse
from ...services.brand import BrandService
from ...core.exceptions import ResourceNotFoundException

router = APIRouter(prefix="/brands")

@router.get("/", response_model=PaginatedResponse[BrandResponse])
@paginated_api_response("获取品牌列表成功")
async def get_brands(
    request: Request,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    country: Optional[str] = Query(None),
    service: BrandService = Depends(get_brand_service)
):
    """获取品牌列表"""
    brands, total = await service.get_brands_paginated(
        page=page,
        size=size,
        search=search,
        is_active=is_active,
        country=country
    )
    
    return {
        "items": [BrandResponse.model_validate(brand).model_dump() for brand in brands],
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/active", response_model=SuccessResponse[List[BrandResponse]])
@api_response("获取启用品牌成功")
async def get_active_brands(
    request: Request,
    service: BrandService = Depends(get_brand_service)
):
    """获取所有启用的品牌"""
    brands = await service.get_active_brands()
    return [BrandResponse.model_validate(brand).model_dump() for brand in brands]

@router.get("/stats", response_model=SuccessResponse[List[BrandStatsResponse]])
@api_response("获取品牌统计成功")
async def get_brand_stats(
    request: Request,
    service: BrandService = Depends(get_brand_service)
):
    """获取品牌统计信息"""
    stats = await service.get_brand_stats()
    return [stat.model_dump() for stat in stats]

@router.get("/search", response_model=SuccessResponse[List[BrandResponse]])
@api_response("搜索品牌成功")
async def search_brands(
    request: Request,
    q: str = Query(..., min_length=1),
    limit: int = Query(10, ge=1, le=50),
    service: BrandService = Depends(get_brand_service)
):
    """搜索品牌"""
    brands = await service.search_brands(q, limit)
    return [BrandResponse.model_validate(brand).model_dump() for brand in brands]

@router.get("/{brand_id}", response_model=SuccessResponse[BrandResponse])
@api_response("获取品牌详情成功")
async def get_brand(
    brand_id: int,
    request: Request,
    service: BrandService = Depends(get_brand_service)
):
    """获取品牌详情"""
    brand = await service.get_by_id(brand_id)
    if not brand:
        raise ResourceNotFoundException("品牌", brand_id)
    
    return BrandResponse.model_validate(brand).model_dump()

@router.post("/", response_model=SuccessResponse[BrandResponse])
@api_response("创建品牌成功")
async def create_brand(
    brand_data: BrandCreate,
    request: Request,
    current_user: User = Depends(require_permission(["brand:create"])),
    service: BrandService = Depends(get_brand_service)
):
    """创建品牌（需要权限）"""
    brand = await service.create_brand(brand_data)
    return BrandResponse.model_validate(brand).model_dump()

@router.put("/{brand_id}", response_model=SuccessResponse[BrandResponse])
@api_response("更新品牌成功")
async def update_brand(
    brand_id: int,
    brand_data: BrandUpdate,
    request: Request,
    current_user: User = Depends(require_permission(["brand:update"])),
    service: BrandService = Depends(get_brand_service)
):
    """更新品牌（需要权限）"""
    brand = await service.update_brand(brand_id, brand_data)
    if not brand:
        raise ResourceNotFoundException("品牌", brand_id)
    
    return BrandResponse.model_validate(brand).model_dump()

@router.delete("/{brand_id}", response_model=SuccessResponse[None])
@api_response("删除品牌成功")
async def delete_brand(
    brand_id: int,
    request: Request,
    current_user: User = Depends(require_permission(["brand:delete"])),
    service: BrandService = Depends(get_brand_service)
):
    """删除品牌（需要权限）"""
    success = await service.delete_brand(brand_id)
    if not success:
        raise ResourceNotFoundException("品牌", brand_id)
    
    return None