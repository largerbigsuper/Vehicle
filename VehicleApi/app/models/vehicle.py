# 标准库
from typing import List, Optional
from datetime import datetime
import uuid

# 第三方库
from sqlalchemy import String, Text, ForeignKey, Index, JSON, Boolean, Integer, DateTime, Float
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.dialects.mysql import CHAR

# 本地应用
from ..database import Base
from .mixins import TimestampMixin, SoftDeleteMixin

class Vehicle(Base, TimestampMixin, SoftDeleteMixin):
    """车型模型表"""
    __tablename__ = "vehicles"
    __table_args__ = (
        # 复合索引
        Index('idx_vehicle_brand_type', 'brand', 'type'),
        Index('idx_vehicle_type_created', 'type', 'created_at'),
        Index('idx_vehicle_brand_created', 'brand', 'created_at'),
        Index('idx_vehicle_status_published', 'status', 'published_at'),
        Index('idx_vehicle_is_top_recommended', 'is_top', 'is_recommended'),
        Index('idx_vehicle_view_count', 'view_count'),
        {'comment': '车型数据表'}
    )
    
    # 主键使用UUID
    id: Mapped[str] = mapped_column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()), comment="车型UUID")
    
    # 基本信息
    brand: Mapped[str] = mapped_column(String(50), index=True, comment="品牌名称")
    model_name: Mapped[str] = mapped_column(String(100), index=True, comment="车型名称")
    type: Mapped[str] = mapped_column(String(30), index=True, comment="车型类型(电动自行车/电动摩托车)")
    subtitle: Mapped[Optional[str]] = mapped_column(String(300), comment="车型副标题/卖点")
    
    # 主图和媒体
    main_image: Mapped[Optional[str]] = mapped_column(String(500), comment="主图URL")
    image_urls: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="车型图片URL列表")
    video_urls: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="车型视频URL列表")
    
    # 富文本描述
    description: Mapped[Optional[str]] = mapped_column(Text, comment="车型描述(富文本)")
    
    # 技术参数
    price_range: Mapped[Optional[str]] = mapped_column(String(50), index=True, comment="价格区间")
    motor_power: Mapped[Optional[float]] = mapped_column(Float, comment="电机功率(W)")
    battery_capacity: Mapped[Optional[float]] = mapped_column(Float, comment="电池容量(Ah)")
    range: Mapped[Optional[int]] = mapped_column(Integer, comment="续航里程(km)")
    weight: Mapped[Optional[float]] = mapped_column(Float, comment="重量(kg)")
    dimensions: Mapped[Optional[str]] = mapped_column(String(100), comment="尺寸(长×宽×高)")
    release_year: Mapped[Optional[int]] = mapped_column(Integer, comment="发布年份")
    
    # 分类和标签
    category: Mapped[str] = mapped_column(String(30), index=True, comment="分类")
    tags: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="标签列表")
    
    # 状态字段
    status: Mapped[str] = mapped_column(String(20), default="draft", index=True, comment="状态(draft/pending/approved/rejected/published)")
    audit_status: Mapped[str] = mapped_column(String(20), default="pending", index=True, comment="审核状态(pending/approved/rejected)")
    publish_status: Mapped[str] = mapped_column(String(20), default="unpublished", index=True, comment="发布状态(unpublished/published/archived)")
    
    # 时间字段
    published_at: Mapped[Optional[datetime]] = mapped_column(DateTime, index=True, comment="发布时间")
    
    # 统计字段
    view_count: Mapped[int] = mapped_column(Integer, default=0, index=True, comment="浏览次数")
    share_count: Mapped[int] = mapped_column(Integer, default=0, comment="分享次数")
    like_count: Mapped[int] = mapped_column(Integer, default=0, comment="点赞次数")
    comment_count: Mapped[int] = mapped_column(Integer, default=0, comment="评论次数")
    favorite_count: Mapped[int] = mapped_column(Integer, default=0, comment="收藏次数")
    
    # 排序和推荐
    sort_order: Mapped[int] = mapped_column(Integer, default=0, index=True, comment="排序权重")
    is_top: Mapped[bool] = mapped_column(Boolean, default=False, index=True, comment="是否置顶")
    is_recommended: Mapped[bool] = mapped_column(Boolean, default=False, index=True, comment="是否推荐")
    recommend_start_time: Mapped[Optional[datetime]] = mapped_column(DateTime, comment="推荐开始时间")
    recommend_end_time: Mapped[Optional[datetime]] = mapped_column(DateTime, comment="推荐结束时间")
    
    # 审核信息
    audit_reason: Mapped[Optional[str]] = mapped_column(String(500), comment="审核意见")
    auditor: Mapped[Optional[str]] = mapped_column(String(50), comment="审核人")
    audited_at: Mapped[Optional[datetime]] = mapped_column(DateTime, comment="审核时间")
    
    # 创建者信息
    creator: Mapped[Optional[str]] = mapped_column(String(50), index=True, comment="创建者")
    
    # 关系
    second_hand_vehicles: Mapped[List["SecondHandVehicle"]] = relationship(back_populates="vehicle")
    article_relations: Mapped[List["Article"]] = relationship(secondary="article_vehicle_relations", back_populates="related_vehicles")

class ArticleVehicleRelation(Base):
    """文章车型关联表"""
    __tablename__ = "article_vehicle_relations"
    __table_args__ = (
        Index('idx_article_vehicle_relation', 'article_id', 'vehicle_id'),
        Index('idx_vehicle_article_relation', 'vehicle_id', 'article_id'),
        {'comment': '文章与车型关联表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, comment="关联ID")
    article_id: Mapped[str] = mapped_column(ForeignKey("articles.id"), index=True, comment="文章ID")
    vehicle_id: Mapped[str] = mapped_column(ForeignKey("vehicles.id"), index=True, comment="车型ID")