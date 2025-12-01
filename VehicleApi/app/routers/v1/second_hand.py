# 标准库
from typing import List, Optional, Dict, Any

# 第三方库
from fastapi import APIRouter, Depends, HTTPException, Query, Request

# 本地应用
from ...models.user import User
from ...models.second_hand_vehicle import SecondHandVehicle
from ...core.auth.decorators import get_current_active_user
from ...core.handlers.response_wrapper import api_response, paginated_api_response
from ...core.dependencies import get_second_hand_vehicle_service
from ...schemas.second_hand_vehicle import SecondHandVehicleCreate, SecondHandVehicleResponse, SecondHandVehicleUpdate
from ...core.responses import SuccessResponse, PaginatedResponse
from ...core.exceptions import ResourceNotFoundException, PermissionException, ValidationException

router = APIRouter(prefix="/second-hand")

@router.get("/", response_model=PaginatedResponse[SecondHandVehicleResponse])
@paginated_api_response("获取二手车列表成功")
async def get_second_hand_vehicles(
    request: Request,
    brand: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    min_year: Optional[int] = Query(None),
    max_year: Optional[int] = Query(None),
    max_mileage: Optional[int] = Query(None),
    condition: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    service = Depends(get_second_hand_vehicle_service)
):
    # 构建筛选条件
    filters: Dict[str, Any] = {}
    if brand:
        filters["brand"] = brand
    if min_price:
        filters["min_price"] = min_price
    if max_price:
        filters["max_price"] = max_price
    if min_year:
        filters["min_year"] = min_year
    if max_year:
        filters["max_year"] = max_year
    if max_mileage:
        filters["max_mileage"] = max_mileage
    if condition:
        filters["condition"] = condition
    if location:
        filters["location"] = location
    
    vehicles, total = await service.get_published_vehicles(page=page, size=size)
    
    return {
        "items": [SecondHandVehicleResponse.model_validate(v).model_dump() for v in vehicles],
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{vehicle_id}", response_model=SuccessResponse[SecondHandVehicleResponse])
@api_response("获取二手车详情成功")
async def get_second_hand_vehicle(
    vehicle_id: int, 
    request: Request,
    service = Depends(get_second_hand_vehicle_service)
):
    vehicle = await service.get_by_id(vehicle_id)
    if not vehicle:
        raise ResourceNotFoundException("二手车", vehicle_id)
    
    return SecondHandVehicleResponse.model_validate(vehicle).model_dump()

@router.post("/", response_model=SuccessResponse[SecondHandVehicleResponse])
@api_response("发布二手车成功")
async def create_second_hand_vehicle(
    vehicle_data: SecondHandVehicleCreate,
    request: Request,
    current_user: User = Depends(get_current_active_user),
    service = Depends(get_second_hand_vehicle_service)
):
    # 设置用户ID
    vehicle_dict = vehicle_data.model_dump()
    vehicle_dict["user_id"] = current_user.id
    vehicle_dict["status"] = "pending"  # 待审核
    
    # 创建二手车信息
    vehicle = await service.create_with_validation(SecondHandVehicleCreate(**vehicle_dict))
    return SecondHandVehicleResponse.model_validate(vehicle).model_dump()

@router.get("/my/", response_model=PaginatedResponse[SecondHandVehicleResponse])
@paginated_api_response("获取我的二手车成功")
async def get_my_second_hand_vehicles(
    request: Request,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    service = Depends(get_second_hand_vehicle_service)
):
    vehicles, total = await service.get_user_vehicles(
        user_id=current_user.id,
        page=page,
        size=size
    )
    
    return {
        "items": [SecondHandVehicleResponse.model_validate(v).model_dump() for v in vehicles],
        "total": total,
        "page": page,
        "size": size
    }

@router.put("/{vehicle_id}/status", response_model=SuccessResponse[None])
@api_response("更新车辆状态成功")
async def update_vehicle_status(
    vehicle_id: int,
    status: str,
    request: Request,
    current_user: User = Depends(get_current_active_user),
    service = Depends(get_second_hand_vehicle_service)
):
    # 验证车辆是否存在
    vehicle = await service.get_by_id(vehicle_id)
    if not vehicle:
        raise ResourceNotFoundException("二手车", vehicle_id)
    
    # 只有车主或管理员可以修改状态
    if vehicle.user_id != current_user.id:
        # 检查是否是管理员
        user_roles = [role.name for role in current_user.roles] if current_user.roles else []
        if "admin" not in user_roles:
            raise PermissionException("权限不足")
    
    valid_statuses = ["pending", "published", "sold", "removed"]
    if status not in valid_statuses:
        raise ValidationException("无效的状态")
    
    success = await service.update_vehicle_status(vehicle_id, status)
    if not success:
        raise ValidationException("更新状态失败")
    
    return None

@router.get("/featured/", response_model=SuccessResponse[list[SecondHandVehicleResponse]])
@api_response("获取精选二手车成功")
async def get_featured_second_hand(
    request: Request,
    limit: int = Query(3, ge=1, le=10),
    service = Depends(get_second_hand_vehicle_service)
):
    """获取精选二手车（首页用）"""
    vehicles, _ = await service.get_published_vehicles(page=1, size=limit)
    return [SecondHandVehicleResponse.model_validate(v).model_dump() for v in vehicles]