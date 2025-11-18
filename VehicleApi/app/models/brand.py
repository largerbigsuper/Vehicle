"""
品牌模型
"""
from typing import List, Optional
from sqlalchemy import String, Text, Boolean, Index
from sqlalchemy.orm import relationship, Mapped, mapped_column

from ..database import Base
from .mixins import TimestampMixin

class Brand(Base, TimestampMixin):
    """品牌表"""
    __tablename__ = "brands"
    __table_args__ = (
        Index('idx_brand_name', 'name'),
        Index('idx_brand_status', 'is_active'),
        {'comment': '品牌信息表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="品牌ID")
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True, comment="品牌名称")
    display_name: Mapped[str] = mapped_column(String(100), comment="显示名称")
    logo_url: Mapped[Optional[str]] = mapped_column(String(500), comment="品牌Logo URL")
    description: Mapped[Optional[str]] = mapped_column(Text, comment="品牌描述")
    country: Mapped[Optional[str]] = mapped_column(String(50), comment="品牌国家")
    website: Mapped[Optional[str]] = mapped_column(String(200), comment="官方网站")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True, comment="是否启用")
    sort_order: Mapped[int] = mapped_column(default=0, comment="排序顺序")
    
    # 关系 - 暂时注释掉，等待相关模型添加外键后再启用
    # vehicle_models: Mapped[List["VehicleModel"]] = relationship(back_populates="brand")
    # second_hand_vehicles: Mapped[List["SecondHandVehicle"]] = relationship(back_populates="brand")
    
    def __repr__(self):
        return f"<Brand(id={self.id}, name='{self.name}')>"