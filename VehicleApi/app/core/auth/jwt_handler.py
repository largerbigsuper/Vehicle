# 标准库
import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Optional, Dict, Any

# 第三方库
from jose import JWTError, jwt
from passlib.context import CryptContext

# 本地应用
from app.config import settings

class JWTHandler:
    """JWT处理器 - 支持双Token机制"""
    
    def __init__(self):
        self.pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")
        self.algorithm = settings.algorithm
        self.secret_key = settings.secret_key
        self.access_token_expire_minutes = settings.access_token_expire_minutes
        self.refresh_token_expire_days = getattr(settings, 'refresh_token_expire_days', 7)
    
    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """验证密码"""
        return self.pwd_context.verify(plain_password, hashed_password)
    
    def get_password_hash(self, password: str) -> str:
        """生成密码哈希"""
        return self.pwd_context.hash(password)
    
    def create_access_token(self, data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
        """创建访问令牌"""
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=self.access_token_expire_minutes)
        
        to_encode.update({
            "exp": expire,
            "type": "access",
            "iat": datetime.utcnow()
        })
        
        return jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
    
    def create_refresh_token(self, user_id: int, session_id: str) -> str:
        """创建刷新令牌"""
        expire = datetime.utcnow() + timedelta(days=self.refresh_token_expire_days)
        
        to_encode = {
            "user_id": user_id,
            "session_id": session_id,
            "exp": expire,
            "type": "refresh",
            "iat": datetime.utcnow(),
            "jti": secrets.token_urlsafe(32)  # JWT ID for token rotation
        }
        
        return jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
    
    def verify_token(self, token: str, token_type: str = "access") -> Optional[Dict[str, Any]]:
        """验证令牌"""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            
            # 检查令牌类型
            if payload.get("type") != token_type:
                return None
            
            # 检查过期时间
            exp = payload.get("exp")
            if exp and datetime.utcfromtimestamp(exp) < datetime.utcnow():
                return None
            
            return payload
            
        except JWTError:
            return None
    
    def decode_token(self, token: str) -> Optional[Dict[str, Any]]:
        """解码令牌（不验证过期时间）"""
        try:
            return jwt.decode(token, self.secret_key, algorithms=[self.algorithm], options={"verify_exp": False})
        except JWTError:
            return None
    
    def generate_device_fingerprint(self, user_agent: str, ip_address: str) -> str:
        """生成设备指纹"""

        fingerprint_data = f"{user_agent}:{ip_address}:{secrets.token_hex(8)}"
        return hashlib.sha256(fingerprint_data.encode()).hexdigest()
    
    def create_token_pair(self, user_id: int, session_id: str, permissions: list = None) -> Dict[str, str]:
        """创建令牌对（访问令牌 + 刷新令牌）"""
        # 访问令牌数据
        access_data = {
            "sub": str(user_id),
            "session_id": session_id,
            "permissions": permissions or []
        }
        
        # 创建令牌对
        access_token = self.create_access_token(access_data)
        refresh_token = self.create_refresh_token(user_id, session_id)
        
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "expires_in": self.access_token_expire_minutes * 60
        }
    
    def refresh_access_token(self, refresh_token: str, new_permissions: list = None) -> Optional[Dict[str, str]]:
        """使用刷新令牌获取新的访问令牌"""
        payload = self.verify_token(refresh_token, "refresh")
        if not payload:
            return None
        
        user_id = payload.get("user_id")
        session_id = payload.get("session_id")
        
        if not user_id or not session_id:
            return None
        
        # 创建新的访问令牌
        access_data = {
            "sub": str(user_id),
            "session_id": session_id,
            "permissions": new_permissions or []
        }
        
        access_token = self.create_access_token(access_data)
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": self.access_token_expire_minutes * 60
        }

# 全局JWT处理器实例
jwt_handler = JWTHandler()