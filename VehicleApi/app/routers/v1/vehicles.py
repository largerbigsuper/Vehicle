from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, Query, Path, Body

from ...core.dependencies import get_vehicle_service
from ...services.vehicle import VehicleService
from ...schemas.vehicle import (
    VehicleCreate, VehicleUpdate, VehicleResponse, VehicleListResponse,
    VehicleSearchParams, VehicleStatusUpdate, VehicleStatsUpdate
)
from ...core.responses import (
    SuccessResponse, ListResponse, ErrorResponse
)
from ...core.exceptions import NotFoundError, ValidationError
from ...core.auth.decorators import get_current_user, check_permissions as require_permissions
from ...models.user import User

router = APIRouter(prefix="/vehicles", tags=["车型管理"])

@router.post("/", response_model=SuccessResponse[VehicleResponse], summary="创建车型")
async def create_vehicle(
    vehicle_data: VehicleCreate,
    current_user: User = Depends(require_permissions(["vehicle:create"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """创建新车型"""
    vehicle = await service.create_vehicle(vehicle_data, current_user.username)
    return SuccessResponse(data=vehicle, message="车型创建成功")

@router.get("/", response_model=SuccessResponse[ListResponse[VehicleListResponse]], summary="获取车型列表")
async def get_vehicles(
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    brand: Optional[str] = Query(None, description="品牌"),
    type: Optional[str] = Query(None, description="车型类型"),
    category: Optional[str] = Query(None, description="分类"),
    status: Optional[str] = Query(None, description="状态"),
    publish_status: Optional[str] = Query(None, description="发布状态"),
    is_top: Optional[bool] = Query(None, description="是否置顶"),
    is_recommended: Optional[bool] = Query(None, description="是否推荐"),
    skip: int = Query(0, ge=0, description="跳过数量"),
    limit: int = Query(20, ge=1, le=100, description="限制数量"),
    order_by: str = Query("created_at", description="排序字段"),
    order_desc: bool = Query(True, description="是否降序"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取车型列表"""
    params = VehicleSearchParams(
        keyword=keyword,
        brand=brand,
        type=type,
        category=category,
        status=status,
        publish_status=publish_status,
        is_top=is_top,
        is_recommended=is_recommended,
        skip=skip,
        limit=limit,
        order_by=order_by,
        order_desc=order_desc
    )
    result = await service.search_vehicles(params)
    
    return SuccessResponse(
        data=ListResponse(
            items=result["items"],
            total=result["total"],
            skip=result["skip"],
            limit=result["limit"],
            has_more=result["has_more"]
        ),
        message="获取成功"
    )

@router.get("/published", response_model=SuccessResponse[ListResponse[VehicleListResponse]], summary="获取已发布车型")
async def get_published_vehicles(
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    brand: Optional[str] = Query(None, description="品牌"),
    type: Optional[str] = Query(None, description="车型类型"),
    category: Optional[str] = Query(None, description="分类"),
    is_top: Optional[bool] = Query(None, description="是否置顶"),
    is_recommended: Optional[bool] = Query(None, description="是否推荐"),
    skip: int = Query(0, ge=0, description="跳过数量"),
    limit: int = Query(20, ge=1, le=100, description="限制数量"),
    order_by: str = Query("created_at", description="排序字段"),
    order_desc: bool = Query(True, description="是否降序"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取已发布的车型列表（公开接口）"""
    result = await service.get_published_vehicles(
        skip=skip,
        limit=limit,
        keyword=keyword,
        brand=brand,
        type=type,
        category=category,
        is_top=is_top,
        is_recommended=is_recommended,
        order_by=order_by,
        order_desc=order_desc
    )
    
    return SuccessResponse(
        data=ListResponse(
            items=result["items"],
            total=result["total"],
            skip=result["skip"],
            limit=result["limit"],
            has_more=result["has_more"]
        ),
        message="获取成功"
    )

@router.get("/recommended", response_model=SuccessResponse[List[VehicleListResponse]], summary="获取推荐车型")
async def get_recommended_vehicles(
    limit: int = Query(10, ge=1, le=50, description="限制数量"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取推荐车型"""
    vehicles = await service.get_recommended_vehicles(limit)
    return SuccessResponse(data=vehicles, message="获取成功")

@router.get("/top", response_model=SuccessResponse[List[VehicleListResponse]], summary="获取置顶车型")
async def get_top_vehicles(
    limit: int = Query(10, ge=1, le=50, description="限制数量"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取置顶车型"""
    vehicles = await service.get_top_vehicles(limit)
    return SuccessResponse(data=vehicles, message="获取成功")

@router.get("/popular", response_model=SuccessResponse[List[VehicleListResponse]], summary="获取热门车型")
async def get_popular_vehicles(
    limit: int = Query(10, ge=1, le=50, description="限制数量"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取热门车型（按浏览量排序）"""
    vehicles = await service.get_popular_vehicles(limit)
    return SuccessResponse(data=vehicles, message="获取成功")

@router.get("/brands", response_model=SuccessResponse[List[str]], summary="获取所有品牌")
async def get_brands(service: VehicleService = Depends(get_vehicle_service)):
    """获取所有品牌"""
    brands = await service.get_brands()
    return SuccessResponse(data=brands, message="获取成功")

@router.get("/categories", response_model=SuccessResponse[List[str]], summary="获取所有分类")
async def get_categories(service: VehicleService = Depends(get_vehicle_service)):
    """获取所有分类"""
    categories = await service.get_categories()
    return SuccessResponse(data=categories, message="获取成功")

@router.get("/{vehicle_id}", response_model=SuccessResponse[VehicleResponse], summary="获取车型详情")
async def get_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    increment_view: bool = Query(False, description="是否增加浏览次数"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取车型详情"""
    vehicle = await service.get_vehicle(vehicle_id, increment_view)
    return SuccessResponse(data=vehicle, message="获取成功")

@router.get("/{vehicle_id}/public", response_model=SuccessResponse[VehicleResponse], summary="获取已发布车型详情")
async def get_published_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取已发布的车型详情（公开接口，自动增加浏览次数）"""
    vehicle = await service.get_published_vehicle(vehicle_id, increment_view=True)
    return SuccessResponse(data=vehicle, message="获取成功")

@router.put("/{vehicle_id}", response_model=SuccessResponse[VehicleResponse], summary="更新车型")
async def update_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    vehicle_data: VehicleUpdate = Body(...),
    current_user: User = Depends(require_permissions(["vehicle:update"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """更新车型信息"""
    vehicle = await service.update_vehicle(vehicle_id, vehicle_data, current_user.username)
    return SuccessResponse(data=vehicle, message="更新成功")

@router.patch("/{vehicle_id}/status", response_model=SuccessResponse[VehicleResponse], summary="更新车型状态")
async def update_vehicle_status(
    vehicle_id: str = Path(..., description="车型ID"),
    status_data: VehicleStatusUpdate = Body(...),
    current_user: User = Depends(require_permissions(["vehicle:audit"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """更新车型状态"""
    vehicle = await service.update_vehicle_status(vehicle_id, status_data, current_user.username)
    return SuccessResponse(data=vehicle, message="状态更新成功")

@router.post("/{vehicle_id}/publish", response_model=SuccessResponse[VehicleResponse], summary="发布车型")
async def publish_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    current_user: User = Depends(require_permissions(["vehicle:publish"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """发布车型"""
    vehicle = await service.publish_vehicle(vehicle_id, current_user.username)
    return SuccessResponse(data=vehicle, message="发布成功")

@router.post("/{vehicle_id}/unpublish", response_model=SuccessResponse[VehicleResponse], summary="下架车型")
async def unpublish_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    current_user: User = Depends(require_permissions(["vehicle:publish"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """下架车型"""
    vehicle = await service.unpublish_vehicle(vehicle_id, current_user.username)
    return SuccessResponse(data=vehicle, message="下架成功")

@router.post("/{vehicle_id}/approve", response_model=SuccessResponse[VehicleResponse], summary="审核通过")
async def approve_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    reason: Optional[str] = Body(None, description="审核意见"),
    current_user: User = Depends(require_permissions(["vehicle:audit"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """审核通过车型"""
    vehicle = await service.approve_vehicle(vehicle_id, current_user.username, reason)
    return SuccessResponse(data=vehicle, message="审核通过")

@router.post("/{vehicle_id}/reject", response_model=SuccessResponse[VehicleResponse], summary="审核拒绝")
async def reject_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    reason: str = Body(..., description="拒绝原因"),
    current_user: User = Depends(require_permissions(["vehicle:audit"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """审核拒绝车型"""
    vehicle = await service.reject_vehicle(vehicle_id, current_user.username, reason)
    return SuccessResponse(data=vehicle, message="审核拒绝")

@router.post("/{vehicle_id}/like", response_model=SuccessResponse[Dict[str, Any]], summary="点赞车型")
async def like_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """点赞车型"""
    stats = await service.increment_like(vehicle_id)
    return SuccessResponse(data=stats, message="点赞成功")

@router.post("/{vehicle_id}/share", response_model=SuccessResponse[Dict[str, Any]], summary="分享车型")
async def share_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """分享车型"""
    stats = await service.increment_share(vehicle_id)
    return SuccessResponse(data=stats, message="分享成功")

@router.post("/{vehicle_id}/favorite", response_model=SuccessResponse[Dict[str, Any]], summary="收藏车型")
async def favorite_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """收藏车型"""
    stats = await service.increment_favorite(vehicle_id)
    return SuccessResponse(data=stats, message="收藏成功")

@router.get("/{vehicle_id}/stats", response_model=SuccessResponse[Dict[str, Any]], summary="获取车型统计")
async def get_vehicle_stats(
    vehicle_id: str = Path(..., description="车型ID"),
    service: VehicleService = Depends(get_vehicle_service)
):
    """获取车型统计信息"""
    stats = await service.get_vehicle_stats(vehicle_id)
    return SuccessResponse(data=stats, message="获取成功")

@router.patch("/{vehicle_id}/stats", response_model=SuccessResponse[Dict[str, Any]], summary="更新车型统计")
async def update_vehicle_stats(
    vehicle_id: str = Path(..., description="车型ID"),
    stats_data: VehicleStatsUpdate = Body(...),
    current_user: User = Depends(require_permissions(["vehicle:update"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """更新车型统计数据"""
    stats = await service.update_stats(vehicle_id, stats_data)
    return SuccessResponse(data=stats, message="更新成功")

@router.delete("/{vehicle_id}", response_model=SuccessResponse[bool], summary="删除车型")
async def delete_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    current_user: User = Depends(require_permissions(["vehicle:delete"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """删除车型（软删除）"""
    success = await service.delete_vehicle(vehicle_id)
    return SuccessResponse(data=success, message="删除成功")

@router.post("/{vehicle_id}/restore", response_model=SuccessResponse[VehicleResponse], summary="恢复车型")
async def restore_vehicle(
    vehicle_id: str = Path(..., description="车型ID"),
    current_user: User = Depends(require_permissions(["vehicle:delete"])),
    service: VehicleService = Depends(get_vehicle_service)
):
    """恢复删除的车型"""
    vehicle = await service.restore_vehicle(vehicle_id)
    return SuccessResponse(data=vehicle, message="恢复成功")