# 标准库
from typing import List, Optional

# 第三方库
from sqlalchemy import String, Text, ForeignKey, Index, JSON
from sqlalchemy.orm import relationship, Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin

class SecondHandVehicle(Base, TimestampMixin):
    """二手车交易表"""
    __tablename__ = "second_hand_vehicles"
    __table_args__ = (
        # 复合索引
        Index('idx_secondhand_location_price', 'location', 'price'),
        Index('idx_secondhand_status_created', 'status', 'created_at'),
        Index('idx_secondhand_model_price', 'model_id', 'price'),
        Index('idx_secondhand_user_status', 'user_id', 'status'),
        Index('idx_secondhand_price_range', 'price', 'created_at'),
        {'comment': '二手车交易信息表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="二手车ID")
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True, comment="发布用户ID")
    model_id: Mapped[int] = mapped_column(ForeignKey("vehicle_models.id"), index=True, comment="车型ID")
    year: Mapped[int] = mapped_column(index=True, comment="购买年份")
    mileage: Mapped[int] = mapped_column(comment="行驶里程(km)")
    condition: Mapped[str] = mapped_column(String(20), index=True, comment="车辆状况(良好/一般/较差)")
    price: Mapped[float] = mapped_column(index=True, comment="售价(元)")
    description: Mapped[Optional[str]] = mapped_column(Text, comment="车辆描述")
    image_urls: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="车辆图片URL列表")
    contact_info: Mapped[str] = mapped_column(String(100), comment="联系方式")
    status: Mapped[str] = mapped_column(String(20), default="pending", index=True, comment="状态(待审核/已发布/已售出/已下架)")
    location: Mapped[Optional[str]] = mapped_column(String(100), index=True, comment="所在地区")
    
    # 关系
    user: Mapped["User"] = relationship(back_populates="second_hand_vehicles")
    model: Mapped["VehicleModel"] = relationship(back_populates="second_hand_vehicles")