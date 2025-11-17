# 标准库
from abc import ABC
from datetime import datetime
from typing import Dict, Any
from uuid import uuid4

class BaseEvent(ABC):
    """基础事件类"""
    
    def __init__(self, data: Dict[str, Any] = None):
        self.event_id = str(uuid4())
        self.timestamp = datetime.utcnow()
        self.data = data or {}
        self.event_type = self.__class__.__name__

class DomainEvent(BaseEvent):
    """领域事件"""
    pass

class IntegrationEvent(BaseEvent):
    """集成事件"""
    pass

class SystemEvent(BaseEvent):
    """系统事件"""
    pass

# 具体事件类型
class UserRegisteredEvent(DomainEvent):
    """用户注册事件"""
    def __init__(self, user_id: int, username: str, email: str):
        super().__init__({
            'user_id': user_id,
            'username': username,
            'email': email
        })

class UserLoginEvent(DomainEvent):
    """用户登录事件"""
    def __init__(self, user_id: int, ip_address: str, device_info: str = None):
        super().__init__({
            'user_id': user_id,
            'ip_address': ip_address,
            'device_info': device_info
        })

class VehicleCreatedEvent(DomainEvent):
    """车辆创建事件"""
    def __init__(self, vehicle_id: int, brand: str, model: str):
        super().__init__({
            'vehicle_id': vehicle_id,
            'brand': brand,
            'model': model
        })

class SecondHandVehiclePublishedEvent(DomainEvent):
    """二手车发布事件"""
    def __init__(self, vehicle_id: int, user_id: int, price: float):
        super().__init__({
            'vehicle_id': vehicle_id,
            'user_id': user_id,
            'price': price
        })

class NewsPublishedEvent(DomainEvent):
    """新闻发布事件"""
    def __init__(self, news_id: int, title: str, author_id: int):
        super().__init__({
            'news_id': news_id,
            'title': title,
            'author_id': author_id
        })