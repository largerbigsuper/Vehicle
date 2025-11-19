import secrets
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.models.user import User
from app.models.user_session import UserSession
from app.models.login_log import LoginLog
from app.models.role import Role
from app.models.permission import Permission
from .jwt_handler import jwt_handler

class SessionManager:
    """会话管理器"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create_session(
        self, 
        user: User, 
        ip_address: str, 
        user_agent: str = None,
        device_name: str = None,
        location: str = None
    ) -> Dict[str, Any]:
        """创建用户会话"""
        # 生成会话ID和设备指纹
        session_id = secrets.token_urlsafe(32)
        device_fingerprint = jwt_handler.generate_device_fingerprint(user_agent or "", ip_address)
        
        # 检查是否已有相同设备的会话
        result = await self.db.execute(
            select(UserSession).where(
                UserSession.user_id == user.id,
                UserSession.device_fingerprint == device_fingerprint,
                UserSession.is_active == True
            )
        )
        existing_session = result.scalar_one_or_none()
        
        # 获取用户权限（使用空列表避免懒加载问题）
        permissions = []
        
        # 创建令牌对
        tokens = jwt_handler.create_token_pair(user.id, session_id, permissions)
        
        # 如果存在，则更新现有会话
        if existing_session:
            existing_session.session_id = session_id
            existing_session.ip_address = ip_address
            existing_session.user_agent = user_agent
            existing_session.device_name = device_name
            existing_session.location = location
            existing_session.login_time = datetime.utcnow()
            existing_session.last_activity = datetime.utcnow()
            existing_session.refresh_token = tokens["refresh_token"]
            existing_session.extend_session()
            session = existing_session
        else:
            # 创建新会话
            session = UserSession(
                session_id=session_id,
                user_id=user.id,
                refresh_token=tokens["refresh_token"],
                device_fingerprint=device_fingerprint,
                device_name=device_name,
                ip_address=ip_address,
                user_agent=user_agent,
                location=location,
                expires_at=datetime.utcnow() + timedelta(days=7)
            )
            self.db.add(session)
        
        # 更新用户最后登录时间
        user.last_login_date = datetime.utcnow()
        
        await self.db.commit()
        await self.db.refresh(session)
        
        return {
            "session_id": session_id,
            "tokens": tokens,
            "user": user,
            "expires_at": session.expires_at
        }
    
    async def refresh_session(self, refresh_token: str) -> Optional[Dict[str, Any]]:
        """刷新会话令牌"""
        # 查找会话
        result = await self.db.execute(
            select(UserSession).where(
                UserSession.refresh_token == refresh_token,
                UserSession.is_active == True
            )
        )
        session = result.scalar_one_or_none()
        
        if not session or session.is_expired:
            return None
        
        # 获取用户并预加载角色权限
        result = await self.db.execute(
            select(User).options(
                selectinload(User.roles).selectinload(Role.permissions)
            ).where(User.id == session.user_id)
        )
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            return None
        
        # 获取最新权限
        permissions = user.get_permissions()
        
        # 创建新的访问令牌
        new_tokens = jwt_handler.refresh_access_token(refresh_token, permissions)
        if not new_tokens:
            return None
        
        # 更新会话活动时间
        session.last_activity = datetime.utcnow()
        await self.db.commit()
        
        return {
            "tokens": new_tokens,
            "user": user,
            "session": session
        }
    
    async def logout_session(self, session_id: str) -> bool:
        """登出指定会话"""
        result = await self.db.execute(
            select(UserSession).where(
                UserSession.session_id == session_id,
                UserSession.is_active == True
            )
        )
        session = result.scalar_one_or_none()
        
        if session:
            session.is_active = False
            await self.db.commit()
            return True
        
        return False
    
    async def logout_all_sessions(self, user_id: int, except_session_id: str = None) -> int:
        """登出用户所有会话"""
        query = select(UserSession).where(
            UserSession.user_id == user_id,
            UserSession.is_active == True
        )
        
        if except_session_id:
            query = query.where(UserSession.session_id != except_session_id)
        
        result = await self.db.execute(query)
        sessions = result.scalars().all()
        count = len(sessions)
        
        for session in sessions:
            session.is_active = False
        
        await self.db.commit()
        return count
    
    async def get_user_sessions(self, user_id: int, active_only: bool = True) -> List[UserSession]:
        """获取用户会话列表"""
        query = select(UserSession).where(UserSession.user_id == user_id)
        
        if active_only:
            query = query.where(UserSession.is_active == True)
        
        query = query.order_by(UserSession.last_activity.desc())
        result = await self.db.execute(query)
        return result.scalars().all()
    
    async def cleanup_expired_sessions(self) -> int:
        """清理过期会话"""
        result = await self.db.execute(
            select(UserSession).where(
                UserSession.expires_at < datetime.utcnow(),
                UserSession.is_active == True
            )
        )
        expired_sessions = result.scalars().all()
        
        count = len(expired_sessions)
        for session in expired_sessions:
            session.is_active = False
        
        await self.db.commit()
        return count
    
    async def log_login_attempt(
        self,
        username: str,
        ip_address: str,
        user_agent: str = None,
        is_success: bool = True,
        failure_reason: str = None,
        user_id: int = None,
        session_id: str = None,
        device_fingerprint: str = None,
        location: str = None
    ) -> LoginLog:
        """记录登录尝试"""
        log = LoginLog(
            user_id=user_id,
            username=username,
            ip_address=ip_address,
            user_agent=user_agent,
            device_fingerprint=device_fingerprint,
            location=location,
            is_success=is_success,
            failure_reason=failure_reason,
            session_id=session_id
        )
        
        self.db.add(log)
        await self.db.commit()
        await self.db.refresh(log)
        
        return log
    
    async def get_login_history(self, user_id: int, limit: int = 50) -> List[LoginLog]:
        """获取用户登录历史"""
        result = await self.db.execute(
            select(LoginLog).where(
                LoginLog.user_id == user_id
            ).order_by(LoginLog.login_time.desc()).limit(limit)
        )
        return result.scalars().all()
    
    async def detect_suspicious_login(self, user_id: int, ip_address: str, location: str = None) -> bool:
        """检测可疑登录"""
        # 获取用户最近的登录记录
        result = await self.db.execute(
            select(LoginLog).where(
                LoginLog.user_id == user_id,
                LoginLog.is_success == True,
                LoginLog.login_time > datetime.utcnow() - timedelta(days=30)
            ).order_by(LoginLog.login_time.desc()).limit(10)
        )
        recent_logs = result.scalars().all()
        
        if not recent_logs:
            return False
        
        # 检查IP地址是否异常
        recent_ips = {log.ip_address for log in recent_logs}
        if ip_address not in recent_ips and len(recent_ips) > 0:
            return True
        
        # 检查地理位置是否异常（如果提供了位置信息）
        if location:
            recent_locations = {log.location for log in recent_logs if log.location}
            if recent_locations and location not in recent_locations:
                return True
        
        return False
    
    async def get_recent_login_attempts(self, username: str, minutes: int = 15) -> List[LoginLog]:
        """获取最近的登录尝试记录"""
        result = await self.db.execute(
            select(LoginLog).where(
                LoginLog.username == username,
                LoginLog.login_time > datetime.utcnow() - timedelta(minutes=minutes)
            )
        )
        return result.scalars().all()