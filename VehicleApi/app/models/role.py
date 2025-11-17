# 标准库
from typing import List, Optional

# 第三方库
from sqlalchemy import String, Text, Boolean, Index, Table, Column, ForeignKey
from sqlalchemy.orm import relationship, Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin

# 角色权限关联表
role_permissions = Table(
    'role_permissions',
    Base.metadata,
    Column('role_id', ForeignKey('roles.id'), primary_key=True),
    Column('permission_id', ForeignKey('permissions.id'), primary_key=True),
    Index('idx_role_permission', 'role_id', 'permission_id')
)

# 用户角色关联表
user_roles = Table(
    'user_roles', 
    Base.metadata,
    Column('user_id', ForeignKey('users.id'), primary_key=True),
    Column('role_id', ForeignKey('roles.id'), primary_key=True),
    Index('idx_user_role', 'user_id', 'role_id')
)

class Role(Base, TimestampMixin):
    """角色表"""
    __tablename__ = "roles"
    __table_args__ = (
        Index('idx_role_name', 'name'),
        Index('idx_role_status', 'is_active'),
        {'comment': '角色信息表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="角色ID")
    name: Mapped[str] = mapped_column(String(50), unique=True, index=True, comment="角色名称")
    display_name: Mapped[str] = mapped_column(String(100), comment="显示名称")
    description: Mapped[Optional[str]] = mapped_column(Text, comment="角色描述")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True, comment="是否启用")
    is_system: Mapped[bool] = mapped_column(Boolean, default=False, comment="是否系统角色")
    
    # 关系
    permissions: Mapped[List["Permission"]] = relationship(
        secondary=role_permissions, 
        back_populates="roles"
    )
    users: Mapped[List["User"]] = relationship(
        secondary=user_roles,
        back_populates="roles"
    )