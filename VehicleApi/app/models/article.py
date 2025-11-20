# 标准库
from typing import List, Optional
from datetime import datetime
import uuid

# 第三方库
from sqlalchemy import String, Text, ForeignKey, Index, JSON, Boolean, Integer, DateTime
from sqlalchemy.orm import relationship, Mapped, mapped_column
from sqlalchemy.dialects.mysql import CHAR

# 本地应用
from ..database import Base
from .mixins import TimestampMixin, SoftDeleteMixin

class Article(Base, TimestampMixin, SoftDeleteMixin):
    """通用文章表"""
    __tablename__ = "articles"
    __table_args__ = (
        Index('idx_article_type_category', 'article_type', 'category'),
        Index('idx_article_author_created', 'author', 'created_at'),
        Index('idx_article_status_published', 'status', 'published_at'),
        Index('idx_article_is_top_recommended', 'is_top', 'is_recommended'),
        Index('idx_article_view_count', 'view_count'),
        {'comment': '通用文章表'}
    )
    
    # 主键使用UUID
    id: Mapped[str] = mapped_column(CHAR(36), primary_key=True, default=lambda: str(uuid.uuid4()), comment="文章UUID")
    
    # 基本信息
    title: Mapped[str] = mapped_column(String(200), index=True, comment="文章标题")
    subtitle: Mapped[Optional[str]] = mapped_column(String(300), comment="文章小标题/摘要")
    cover_image: Mapped[Optional[str]] = mapped_column(String(500), comment="封面图片URL")
    content: Mapped[str] = mapped_column(Text, comment="文章内容(富文本)")
    author: Mapped[str] = mapped_column(String(50), index=True, comment="作者")
    article_type: Mapped[str] = mapped_column(String(20), index=True, comment="文章类型(news/maintenance/modification)")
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
    
    # 关系
    related_models: Mapped[List["VehicleModel"]] = relationship(secondary="article_model_relations", back_populates="article_relations")

class ArticleModelRelation(Base):
    """文章车型关联表"""
    __tablename__ = "article_model_relations"
    __table_args__ = (
        Index('idx_article_model_relation', 'article_id', 'model_id'),
        Index('idx_model_article_relation', 'model_id', 'article_id'),
        {'comment': '文章与车型关联表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, comment="关联ID")
    article_id: Mapped[str] = mapped_column(ForeignKey("articles.id"), index=True, comment="文章ID")
    model_id: Mapped[int] = mapped_column(ForeignKey("vehicle_models.id"), index=True, comment="车型ID")