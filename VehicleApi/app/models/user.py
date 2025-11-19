# 标准库
from typing import List, Optional
from datetime import datetime

# 第三方库
from sqlalchemy import String, DateTime, Index, Boolean
from sqlalchemy.orm import relationship, Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin
from .role import user_roles

class User(Base, TimestampMixin):
    """用户表"""
    __tablename__ = "users"
    __table_args__ = (
        # 复合索引
        Index('idx_user_status_created', 'is_active', 'created_at'),
        Index('idx_user_login_date', 'last_login_date'),
        {'comment': '用户信息表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="用户ID")
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True, comment="用户名")
    nickname: Mapped[Optional[str]] = mapped_column(String(50), comment="昵称")
    avatar: Mapped[Optional[str]] = mapped_column(String(500), comment="头像URL")
    password_hash: Mapped[str] = mapped_column(String(255), comment="密码哈希")
    email: Mapped[str] = mapped_column(String(100), unique=True, index=True, comment="邮箱地址")
    phone: Mapped[Optional[str]] = mapped_column(String(20), index=True, comment="手机号码")
    last_login_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), comment="最后登录时间")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True, comment="是否启用")
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, comment="是否验证")
    
    # 关系
    roles: Mapped[List["Role"]] = relationship(secondary=user_roles, back_populates="users")
    sessions: Mapped[List["UserSession"]] = relationship(back_populates="user")
    login_logs: Mapped[List["LoginLog"]] = relationship(back_populates="user")
    second_hand_vehicles: Mapped[List["SecondHandVehicle"]] = relationship(back_populates="user")
    
    def has_role(self, role_name: str) -> bool:
        """检查用户是否拥有指定角色"""
        return any(role.name == role_name for role in self.roles)
    
    def has_permission(self, permission_code: str) -> bool:
        """检查用户是否拥有指定权限"""
        for role in self.roles:
            if role.is_active and any(perm.code == permission_code and perm.is_active for perm in role.permissions):
                return True
        return False
    
    def get_permissions(self) -> List[str]:
        """获取用户所有权限代码"""
        permissions = set()
        for role in self.roles:
            if role.is_active:
                for perm in role.permissions:
                    if perm.is_active:
                        permissions.add(perm.code)
        return list(permissions)