# 标准库
from typing import List, Optional

# 第三方库
from pydantic import BaseModel, ConfigDict

class VehicleModelBase(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    brand: str
    model_name: str
    type: str
    price_range: Optional[str] = None
    motor_power: Optional[float] = None
    battery_capacity: Optional[float] = None
    range: Optional[int] = None
    weight: Optional[float] = None
    dimensions: Optional[str] = None
    release_year: Optional[int] = None
    description: Optional[str] = None
    image_urls: Optional[List[str]] = []
    video_urls: Optional[List[str]] = []

class VehicleModelCreate(VehicleModelBase):
    pass

class VehicleModelUpdate(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    brand: Optional[str] = None
    model_name: Optional[str] = None
    type: Optional[str] = None
    price_range: Optional[str] = None
    motor_power: Optional[float] = None
    battery_capacity: Optional[float] = None
    range: Optional[int] = None
    weight: Optional[float] = None
    dimensions: Optional[str] = None
    release_year: Optional[int] = None
    description: Optional[str] = None
    image_urls: Optional[List[str]] = None
    video_urls: Optional[List[str]] = None

class VehicleModelResponse(VehicleModelBase):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: int