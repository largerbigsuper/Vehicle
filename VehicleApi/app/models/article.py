# 标准库
from typing import List, Optional

# 第三方库
from sqlalchemy import String, Text, ForeignKey, Index, JSON
from sqlalchemy.orm import relationship, Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin

class Article(Base, TimestampMixin):
    """通用文章表"""
    __tablename__ = "articles"
    __table_args__ = (
        Index('idx_article_type_category', 'article_type', 'category'),
        Index('idx_article_author_created', 'author', 'created_at'),
        Index('idx_article_views_created', 'views', 'created_at'),
        {'comment': '通用文章表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="文章ID")
    title: Mapped[str] = mapped_column(String(200), index=True, comment="文章标题")
    content: Mapped[str] = mapped_column(Text, comment="文章内容")
    author: Mapped[str] = mapped_column(String(50), index=True, comment="作者")
    article_type: Mapped[str] = mapped_column(String(20), index=True, comment="文章类型(news/maintenance/modification)")
    category: Mapped[str] = mapped_column(String(30), index=True, comment="分类")
    tags: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="标签列表")
    image_urls: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="图片URL列表")
    video_urls: Mapped[Optional[List[str]]] = mapped_column(JSON, comment="视频URL列表")
    views: Mapped[int] = mapped_column(default=0, comment="浏览次数")
    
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
    article_id: Mapped[int] = mapped_column(ForeignKey("articles.id"), index=True, comment="文章ID")
    model_id: Mapped[int] = mapped_column(ForeignKey("vehicle_models.id"), index=True, comment="车型ID")