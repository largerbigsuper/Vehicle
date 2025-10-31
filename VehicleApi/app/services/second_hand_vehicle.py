from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from fastapi import HTTPException
from .base import BaseService
from ..repositories.second_hand_vehicle import SecondHandVehicleRepository
from ..schemas import SecondHandVehicleResponse

class SecondHandVehicleService(BaseService):
    def __init__(self, db: Session):
        super().__init__(db)
        self._repository = SecondHandVehicleRepository(db)

    def get_repository(self):
        return self._repository

    def get_vehicles_list(
        self,
        db: Session,
        *,
        filters: Dict[str, Any] = None,
        page: int = 1,
        size: int = 20
    ) -> dict:
        if filters:
            vehicles = self._repository.search_with_filters(filters, (page-1)*size, size)
        else:
            vehicles = self._repository.get_published((page-1)*size, size)
        
        # 简化版本的总数计算
        total = len(vehicles) if len(vehicles) < size else (page * size) + 1
        
        return {
            "items": [SecondHandVehicleResponse.from_orm(vehicle).dict() for vehicle in vehicles],
            "total": total,
            "page": page,
            "size": size
        }

    def get_vehicle_by_id(self, db: Session, *, vehicle_id: int) -> SecondHandVehicleResponse:
        vehicle = self._repository.get_by_id(vehicle_id)
        if not vehicle:
            raise HTTPException(status_code=404, detail="Vehicle not found")
        return vehicle

    def get_user_vehicles(
        self,
        db: Session,
        *,
        user_id: int,
        page: int = 1,
        size: int = 20
    ) -> dict:
        vehicles = self._repository.get_by_user(user_id, (page-1)*size, size)
        total = len(vehicles) if len(vehicles) < size else (page * size) + 1
        
        return {
            "items": [SecondHandVehicleResponse.from_orm(vehicle).dict() for vehicle in vehicles],
            "total": total,
            "page": page,
            "size": size
        }

    def update_vehicle_status(self, db: Session, *, vehicle_id: int, status: str) -> bool:
        return self._repository.update_status(vehicle_id, status)