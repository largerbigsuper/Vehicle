from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from ..database import get_async_db
from ..schemas.vehicle_model import VehicleModelCreate, VehicleModelUpdate, VehicleModelResponse
from ..schemas.responses import SuccessResponse, PaginatedResponse
from ..services.vehicle import VehicleService
from ..core.auth.decorators import get_current_active_user, check_permissions
from ..core.response_wrapper import api_response, paginated_api_response
from ..models import User

router = APIRouter(prefix="/vehicles")

@router.get("/", response_model=PaginatedResponse[VehicleModelResponse])
@paginated_api_response("获取车辆列表成功")
async def get_vehicles(
    request: Request,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    brand: str = Query(None),
    db: AsyncSession = Depends(get_async_db)
):
    """获取车辆列表"""
    service = VehicleService(db)
    skip = (page - 1) * size
    
    if brand:
        vehicles = await service.get_by_brand(brand, skip, size)
        total = await service.count_by_brand(brand)
    else:
        vehicles = await service.get_all(skip, size)
        total = await service.count()
    
    return {
        "items": vehicles,
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{vehicle_id}", response_model=SuccessResponse[VehicleModelResponse])
@api_response("获取车辆详情成功")
async def get_vehicle(
    vehicle_id: int,
    request: Request,
    db: AsyncSession = Depends(get_async_db)
):
    """获取车辆详情"""
    service = VehicleService(db)
    vehicle = await service.get_by_id(vehicle_id)
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="车辆不存在"
        )
    
    return VehicleModelResponse.model_validate(vehicle).model_dump()

@router.post("/", response_model=SuccessResponse[VehicleModelResponse])
@api_response("车辆创建成功")
async def create_vehicle(
    vehicle_data: VehicleModelCreate,
    request: Request,
    current_user: User = Depends(check_permissions(["vehicle:create"])),
    db: AsyncSession = Depends(get_async_db)
):
    """创建车辆（需要权限）"""
    service = VehicleService(db)
    try:
        vehicle = await service.create_with_validation(vehicle_data)
        return VehicleModelResponse.model_validate(vehicle).model_dump()
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.put("/{vehicle_id}", response_model=SuccessResponse[VehicleModelResponse])
@api_response("车辆更新成功")
async def update_vehicle(
    vehicle_id: int,
    vehicle_data: VehicleModelUpdate,
    request: Request,
    current_user: User = Depends(check_permissions(["vehicle:update"])),
    db: AsyncSession = Depends(get_async_db)
):
    """更新车辆（需要权限）"""
    service = VehicleService(db)
    try:
        vehicle = await service.update_with_validation(vehicle_id, vehicle_data)
        if not vehicle:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="车辆不存在"
            )
        return VehicleModelResponse.model_validate(vehicle).model_dump()
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.delete("/{vehicle_id}", response_model=SuccessResponse[None])
@api_response("车辆删除成功")
async def delete_vehicle(
    vehicle_id: int,
    request: Request,
    current_user: User = Depends(check_permissions(["vehicle:delete"])),
    db: AsyncSession = Depends(get_async_db)
):
    """删除车辆（需要权限）"""
    service = VehicleService(db)
    success = await service.delete(vehicle_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="车辆不存在"
        )
    
    return None

@router.get("/search/", response_model=PaginatedResponse[VehicleModelResponse])
@paginated_api_response("搜索车辆成功")
async def search_vehicles(
    request: Request,
    q: str = Query(..., min_length=1),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_async_db)
):
    """搜索车辆"""
    service = VehicleService(db)
    skip = (page - 1) * size
    vehicles = await service.search(q, skip, size)
    total = len(vehicles)  # 简化版本，实际应该有专门的count方法
    
    return {
        "items": vehicles,
        "total": total,
        "page": page,
        "size": size
    }