# 标准库
from typing import List, Optional

# 第三方库
from sqlalchemy import String, Text, Boolean, Index
from sqlalchemy.orm import relationship, Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin
from .role import role_permissions

class Permission(Base, TimestampMixin):
    """权限表"""
    __tablename__ = "permissions"
    __table_args__ = (
        Index('idx_permission_code', 'code'),
        Index('idx_permission_resource', 'resource', 'action'),
        Index('idx_permission_status', 'is_active'),
        {'comment': '权限信息表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="权限ID")
    code: Mapped[str] = mapped_column(String(100), unique=True, index=True, comment="权限代码")
    name: Mapped[str] = mapped_column(String(100), comment="权限名称")
    description: Mapped[Optional[str]] = mapped_column(Text, comment="权限描述")
    resource: Mapped[str] = mapped_column(String(50), index=True, comment="资源类型")
    action: Mapped[str] = mapped_column(String(50), index=True, comment="操作类型")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True, comment="是否启用")
    
    # 关系
    roles: Mapped[List["Role"]] = relationship(
        secondary=role_permissions,
        back_populates="permissions"
    )