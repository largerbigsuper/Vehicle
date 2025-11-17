# 标准库
from typing import Optional
from datetime import datetime

# 第三方库
from sqlalchemy import String, DateTime, Text, Boolean, Index, ForeignKey
from sqlalchemy.orm import relationship, Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin

class LoginLog(Base, TimestampMixin):
    """登录日志表"""
    __tablename__ = "login_logs"
    __table_args__ = (
        Index('idx_login_user_time', 'user_id', 'login_time'),
        Index('idx_login_ip', 'ip_address'),
        Index('idx_login_status', 'is_success'),
        Index('idx_login_device', 'device_fingerprint'),
        {'comment': '用户登录日志表'}
    )
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="日志ID")
    user_id: Mapped[Optional[int]] = mapped_column(ForeignKey('users.id'), index=True, comment="用户ID")
    username: Mapped[str] = mapped_column(String(50), index=True, comment="用户名")
    login_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, index=True, comment="登录时间")
    ip_address: Mapped[str] = mapped_column(String(45), index=True, comment="IP地址")
    user_agent: Mapped[Optional[str]] = mapped_column(Text, comment="用户代理")
    device_fingerprint: Mapped[Optional[str]] = mapped_column(String(255), index=True, comment="设备指纹")
    location: Mapped[Optional[str]] = mapped_column(String(100), comment="登录地点")
    is_success: Mapped[bool] = mapped_column(Boolean, index=True, comment="是否成功")
    failure_reason: Mapped[Optional[str]] = mapped_column(String(255), comment="失败原因")
    session_id: Mapped[Optional[str]] = mapped_column(String(255), index=True, comment="会话ID")
    
    # 关系
    user: Mapped[Optional["User"]] = relationship(back_populates="login_logs")