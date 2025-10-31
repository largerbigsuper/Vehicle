"""仓储模块"""

from .base import BaseRepository
# from .vehicle_model import VehicleModelRepository
from .news import NewsRepository
from .second_hand_vehicle import SecondHandVehicleRepository
from .maintenance_guide import MaintenanceGuideRepository
from .modification_knowledge import ModificationKnowledgeRepository
from .user import UserRepository

__all__ = [
    'BaseRepository',
    # 'VehicleModelRepository',
    'NewsRepository',
    'SecondHandVehicleRepository',
    'MaintenanceGuideRepository',
    'ModificationKnowledgeRepository',
    'UserRepository'
]