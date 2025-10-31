from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc, and_
from .base import BaseRepository
from ..models.second_hand_vehicle import SecondHandVehicle
from ..models.vehicle_model import VehicleModel
from ..schemas.second_hand_vehicle import SecondHandVehicleCreate, SecondHandVehicleUpdate

class SecondHandVehicleRepository(BaseRepository[SecondHandVehicle]):
    """二手车仓储"""
    
    def __init__(self, db: Session):
        super().__init__(db, SecondHandVehicle)
    
    def get_by_id(self, vehicle_id: int) -> Optional[SecondHandVehicle]:
        """根据ID获取二手车"""
        return self.db.query(SecondHandVehicle).options(
            joinedload(SecondHandVehicle.model)
        ).filter(SecondHandVehicle.id == vehicle_id).first()
    
    def get_published(self, skip: int = 0, limit: int = 100) -> List[SecondHandVehicle]:
        """获取已发布的二手车"""
        return self.db.query(SecondHandVehicle).options(
            joinedload(SecondHandVehicle.model)
        ).filter(
            SecondHandVehicle.status == "published"
        ).order_by(desc(SecondHandVehicle.publish_date)).offset(skip).limit(limit).all()
    
    def get_by_user(self, user_id: int, skip: int = 0, limit: int = 100) -> List[SecondHandVehicle]:
        """获取用户的二手车"""
        return self.db.query(SecondHandVehicle).options(
            joinedload(SecondHandVehicle.model)
        ).filter(
            SecondHandVehicle.user_id == user_id
        ).order_by(desc(SecondHandVehicle.publish_date)).offset(skip).limit(limit).all()
    
    def search_with_filters(self, filters: dict, skip: int = 0, limit: int = 100) -> List[SecondHandVehicle]:
        """根据条件搜索二手车"""
        query = self.db.query(SecondHandVehicle).options(
            joinedload(SecondHandVehicle.model)
        ).filter(SecondHandVehicle.status == "published")
        
        # 品牌筛选
        if filters.get("brand"):
            query = query.join(VehicleModel).filter(
                VehicleModel.brand.ilike(f"%{filters['brand']}%")
            )
        
        # 价格筛选
        if filters.get("min_price"):
            query = query.filter(SecondHandVehicle.price >= filters["min_price"])
        if filters.get("max_price"):
            query = query.filter(SecondHandVehicle.price <= filters["max_price"])
        
        # 年份筛选
        if filters.get("min_year"):
            query = query.filter(SecondHandVehicle.year >= filters["min_year"])
        if filters.get("max_year"):
            query = query.filter(SecondHandVehicle.year <= filters["max_year"])
        
        # 里程筛选
        if filters.get("max_mileage"):
            query = query.filter(SecondHandVehicle.mileage <= filters["max_mileage"])
        
        # 车况筛选
        if filters.get("condition"):
            query = query.filter(SecondHandVehicle.condition == filters["condition"])
        
        # 地区筛选
        if filters.get("location"):
            query = query.filter(SecondHandVehicle.location.ilike(f"%{filters['location']}%"))
        
        return query.order_by(desc(SecondHandVehicle.publish_date)).offset(skip).limit(limit).all()
    
    def update_status(self, vehicle_id: int, status: str) -> bool:
        """更新车辆状态"""
        vehicle = self.get_by_id(vehicle_id)
        if vehicle:
            vehicle.status = status
            self.db.commit()
            return True
        return False