"""仓储模块"""

from .base import BaseRepository
from .vehicle import VehicleRepository
from .news import NewsRepository
from .second_hand_vehicle import SecondHandVehicleRepository
from .maintenance_guide import MaintenanceGuideRepository
from .modification_knowledge import ModificationKnowledgeRepository
from .user import UserRepository

__all__ = [
    "BaseRepository",
    "VehicleRepository",
    "NewsRepository",
    "SecondHandVehicleRepository",
    "MaintenanceGuideRepository",
    "ModificationKnowledgeRepository",
    "UserRepository"
]