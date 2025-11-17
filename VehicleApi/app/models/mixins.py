# 标准库
from typing import Optional
from datetime import datetime

# 第三方库
from sqlalchemy import DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

class TimestampMixin:
    """时间戳Mixin，提供创建时间和更新时间字段"""
    
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), 
        server_default=func.now(),
        comment="创建时间"
    )
    
    updated_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        comment="更新时间"
    )

class SoftDeleteMixin:
    """软删除Mixin，提供删除标记和删除时间"""
    
    is_deleted: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        index=True,
        comment="是否已删除"
    )
    
    deleted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="删除时间"
    )
    
    def soft_delete(self):
        """执行软删除"""
        self.is_deleted = True
        self.deleted_at = func.now()
    
    def restore(self):
        """恢复软删除"""
        self.is_deleted = False
        self.deleted_at = None