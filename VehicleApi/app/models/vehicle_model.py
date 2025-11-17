# 标准库
from typing import List, Optional

# 第三方库
from sqlalchemy import String, Text, Integer, Index, JSON
from sqlalchemy.orm import relationship, Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin

class VehicleModel(Base, TimestampMixin):
    """车型模型表"""
    __tablename__ = "vehicle_models"
    __table_args__ = (
        # 复合索引
        Index('idx_vehicle_brand_type', 'brand', 'type'),
        Index('idx_vehicle_type_created', 'type', 'created_at'),
        Index('idx_vehicle_brand_created', 'brand', 'created_at'),
        # 全文搜索索引（PostgreSQL）
        # Index('idx_vehicle_search', 'model_name', 'description', postgresql_using='gin'),
        {'comment': '车型数据表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="车型ID")
    brand: Mapped[str] = mapped_column(String(50), index=True, comment="品牌名称")
    model_name: Mapped[str] = mapped_column(String(100), index=True, comment="车型名称")
    type: Mapped[str] = mapped_column(String(30), index=True, comment="车型类型(电动自行车/电动摩托车)")
    price_range: Mapped[Optional[str]] = mapped_column(String(50), index=True, comment="价格区间")
    motor_power: Mapped[Optional[float]] = mapped_column(comment="电机功率(W)")
    battery_capacity: Mapped[Optional[float]] = mapped_column(comment="电池容量(Ah)")
    range: Mapped[Optional[int]] = mapped_column(comment="续航里程(km)")
    weight: Mapped[Optional[float]] = mapped_column(comment="重量(kg)")
    dimensions: Mapped[Optional[str]] = mapped_column(String(100), comment="尺寸(长×宽×高)")
    release_year: Mapped[Optional[int]] = mapped_column(comment="发布年份")
    description: Mapped[Optional[str]] = mapped_column(Text, comment="车型描述")
    image_urls: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="车型图片URL列表")
    video_urls: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="车型视频URL列表")
    
    # 关系
    second_hand_vehicles: Mapped[List["SecondHandVehicle"]] = relationship(back_populates="model")
    article_relations: Mapped[List["Article"]] = relationship(secondary="article_model_relations", back_populates="related_models")