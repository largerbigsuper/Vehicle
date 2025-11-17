# 标准库
from typing import List, Optional
from datetime import datetime

# 第三方库
from pydantic import BaseModel, ConfigDict

# 本地应用
from .vehicle_model import VehicleModelResponse

class SecondHandVehicleBase(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    model_id: int
    year: int
    mileage: int
    condition: str
    price: float
    description: Optional[str] = None
    image_urls: Optional[List[str]] = []
    contact_info: str
    location: Optional[str] = None

class SecondHandVehicleCreate(SecondHandVehicleBase):
    pass

class SecondHandVehicleUpdate(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    model_id: Optional[int] = None
    year: Optional[int] = None
    mileage: Optional[int] = None
    condition: Optional[str] = None
    price: Optional[float] = None
    description: Optional[str] = None
    image_urls: Optional[List[str]] = None
    contact_info: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None

class SecondHandVehicleResponse(SecondHandVehicleBase):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: int
    user_id: int
    publish_date: datetime
    status: str
    model: Optional[VehicleModelResponse] = None