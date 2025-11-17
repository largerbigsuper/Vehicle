# 标准库
from typing import Optional
from datetime import datetime, timedelta

# 第三方库
from sqlalchemy import String, DateTime, Text, Boolean, Index, ForeignKey
from sqlalchemy.orm import relationship, Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin

class UserSession(Base, TimestampMixin):
    """用户会话表"""
    __tablename__ = "user_sessions"
    __table_args__ = (
        Index('idx_session_user', 'user_id'),
        Index('idx_session_token', 'refresh_token'),
        Index('idx_session_device', 'device_fingerprint'),
        Index('idx_session_status', 'is_active'),
        Index('idx_session_expires', 'expires_at'),
        {'comment': '用户会话管理表'}
    )
    
    session_id: Mapped[str] = mapped_column(String(255), primary_key=True, comment="会话ID")
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), index=True, comment="用户ID")
    refresh_token: Mapped[str] = mapped_column(String(500), unique=True, index=True, comment="刷新令牌")
    device_fingerprint: Mapped[str] = mapped_column(String(255), index=True, comment="设备指纹")
    device_name: Mapped[Optional[str]] = mapped_column(String(100), comment="设备名称")
    ip_address: Mapped[str] = mapped_column(String(45), comment="IP地址")
    user_agent: Mapped[Optional[str]] = mapped_column(Text, comment="用户代理")
    location: Mapped[Optional[str]] = mapped_column(String(100), comment="登录地点")
    login_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, comment="登录时间")
    last_activity: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, comment="最后活动时间")
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True, comment="过期时间")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True, comment="是否活跃")
    
    # 关系
    user: Mapped["User"] = relationship(back_populates="sessions")
    
    @property
    def is_expired(self) -> bool:
        """检查会话是否过期"""
        return datetime.utcnow() > self.expires_at
    
    def extend_session(self, days: int = 7):
        """延长会话时间"""
        self.expires_at = datetime.utcnow() + timedelta(days=days)
        self.last_activity = datetime.utcnow()