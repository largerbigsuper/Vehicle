# from .user import UserBase, UserCreate, UserResponse  # 暂时注释掉，避免email-validator依赖问题
from .article import ArticleBase, ArticleCreate, ArticleResponse, ArticleUpdate
from .vehicle_model import VehicleModelBase, VehicleModelCreate, VehicleModelResponse, VehicleModelUpdate
from .news import NewsBase, NewsCreate, NewsResponse
from .second_hand_vehicle import SecondHandVehicleBase, SecondHandVehicleCreate, SecondHandVehicleResponse
from .modification_knowledge import ModificationKnowledgeBase, ModificationKnowledgeCreate, ModificationKnowledgeResponse
from .maintenance_guide import MaintenanceGuideBase, MaintenanceGuideCreate, MaintenanceGuideResponse
from .common import SearchParams, PaginatedResponse

__all__ = [
    # "UserBase", "UserCreate", "UserResponse",
    "ArticleBase", "ArticleCreate", "ArticleResponse", "ArticleUpdate",
    "VehicleModelBase", "VehicleModelCreate", "VehicleModelResponse", "VehicleModelUpdate",
    "NewsBase", "NewsCreate", "NewsResponse",
    "SecondHandVehicleBase", "SecondHandVehicleCreate", "SecondHandVehicleResponse",
    "ModificationKnowledgeBase", "ModificationKnowledgeCreate", "ModificationKnowledgeResponse",
    "MaintenanceGuideBase", "MaintenanceGuideCreate", "MaintenanceGuideResponse",
    "SearchParams", "PaginatedResponse"
]