# 标准库
import re
from typing import Optional, Dict, Any
from datetime import datetime, timedelta

# 第三方库
from pydantic import BaseModel, validator

class AuthValidator:
    """认证相关验证器"""
    
    @staticmethod
    def validate_password(password: str) -> Dict[str, Any]:
        """验证密码强度"""
        errors = []
        score = 0
        
        # 长度检查
        if len(password) < 8:
            errors.append("密码长度至少8位")
        elif len(password) >= 12:
            score += 2
        else:
            score += 1
        
        # 复杂度检查
        if re.search(r'[a-z]', password):
            score += 1
        else:
            errors.append("密码必须包含小写字母")
        
        # if re.search(r'[A-Z]', password):
        #     score += 1
        # else:
        #     errors.append("密码必须包含大写字母")
        
        if re.search(r'\d', password):
            score += 1
        else:
            errors.append("密码必须包含数字")
        
        if re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            score += 2
        
        # 常见密码检查
        common_passwords = [
            "password", "123456", "123456789", "qwerty", "abc123",
            "password123", "admin", "root", "user", "guest"
        ]
        
        if password.lower() in common_passwords:
            errors.append("不能使用常见密码")
            score = 0
        
        # 评分等级
        if score >= 6:
            strength = "强"
        elif score >= 4:
            strength = "中"
        else:
            strength = "弱"
        
        return {
            "is_valid": len(errors) == 0,
            "errors": errors,
            "score": score,
            "strength": strength
        }
    
    @staticmethod
    def validate_username(username: str) -> Dict[str, Any]:
        """验证用户名"""
        errors = []
        
        # 长度检查
        if len(username) < 3:
            errors.append("用户名长度至少3位")
        elif len(username) > 50:
            errors.append("用户名长度不能超过50位")
        
        # 格式检查
        if not re.match(r'^[a-zA-Z0-9_]+$', username):
            errors.append("用户名只能包含字母、数字和下划线")
        
        # 首字符检查
        if username and not username[0].isalpha():
            errors.append("用户名必须以字母开头")
        
        # 保留词检查
        reserved_words = [
            "root", "system", "api", "www", "mail", "ftp",
            "test", "guest", "anonymous", "null", "undefined"
        ]
        
        if username.lower() in reserved_words:
            errors.append("不能使用保留的用户名")
        
        return {
            "is_valid": len(errors) == 0,
            "errors": errors
        }
    
    @staticmethod
    def validate_email(email: str) -> Dict[str, Any]:
        """验证邮箱地址"""
        errors = []
        
        # 基本格式检查
        email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        if not re.match(email_pattern, email):
            errors.append("邮箱格式不正确")
        
        # 长度检查
        if len(email) > 100:
            errors.append("邮箱地址过长")
        
        # 域名检查
        if '@' in email:
            domain = email.split('@')[1]
            if domain.startswith('.') or domain.endswith('.'):
                errors.append("邮箱域名格式不正确")
        
        return {
            "is_valid": len(errors) == 0,
            "errors": errors
        }
    
    @staticmethod
    def validate_phone(phone: str) -> Dict[str, Any]:
        """验证手机号码"""
        errors = []
        
        # 移除空格和特殊字符
        clean_phone = re.sub(r'[\s\-\(\)]', '', phone)
        
        # 中国手机号格式检查
        china_mobile_pattern = r'^1[3-9]\d{9}$'
        if not re.match(china_mobile_pattern, clean_phone):
            errors.append("手机号格式不正确")
        
        return {
            "is_valid": len(errors) == 0,
            "errors": errors,
            "clean_phone": clean_phone
        }
    
    @staticmethod
    def validate_login_attempt(ip_address: str, username: str, 
                             recent_attempts: list) -> Dict[str, Any]:
        """验证登录尝试（防暴力破解）"""
        now = datetime.utcnow()
        
        # 统计最近15分钟的失败尝试
        recent_failures = [
            attempt for attempt in recent_attempts
            if not attempt.is_success and 
            attempt.login_time > now - timedelta(minutes=15)
        ]
        
        # IP限制：同一IP 15分钟内最多5次失败
        ip_failures = [
            attempt for attempt in recent_failures
            if attempt.ip_address == ip_address
        ]
        
        # 用户名限制：同一用户名 15分钟内最多3次失败
        username_failures = [
            attempt for attempt in recent_failures
            if attempt.username == username
        ]
        
        errors = []
        
        if len(ip_failures) >= 5:
            errors.append("IP地址被临时锁定，请15分钟后重试")
        
        if len(username_failures) >= 3:
            errors.append("用户名被临时锁定，请15分钟后重试")
        
        return {
            "is_allowed": len(errors) == 0,
            "errors": errors,
            "ip_attempts": len(ip_failures),
            "username_attempts": len(username_failures)
        }
    
    @staticmethod
    def validate_device_fingerprint(user_agent: str, ip_address: str) -> Dict[str, Any]:
        """验证设备指纹"""
        errors = []
        
        # 检查User-Agent
        if not user_agent or len(user_agent.strip()) == 0:
            errors.append("缺少设备信息")
        elif len(user_agent) > 1000:
            errors.append("设备信息过长")
        
        # 检查IP地址格式
        ip_pattern = r'^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$'
        ipv6_pattern = r'^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$'
        
        if not (re.match(ip_pattern, ip_address) or re.match(ipv6_pattern, ip_address)):
            errors.append("IP地址格式不正确")
        
        return {
            "is_valid": len(errors) == 0,
            "errors": errors
        }

# Pydantic模型用于请求验证
class LoginRequest(BaseModel):
    """登录请求模型"""
    username: str
    password: str
    device_name: Optional[str] = None
    remember_me: bool = False
    
    @validator('username')
    def validate_username_field(cls, v):
        result = AuthValidator.validate_username(v)
        if not result['is_valid']:
            raise ValueError('; '.join(result['errors']))
        return v
    
    @validator('password')
    def validate_password_field(cls, v):
        if len(v) < 6:  # 登录时的最低要求
            raise ValueError('密码长度至少6位')
        return v

class RegisterRequest(BaseModel):
    """注册请求模型"""
    username: str
    email: str
    password: str
    phone: Optional[str] = None
    
    @validator('username')
    def validate_username_field(cls, v):
        result = AuthValidator.validate_username(v)
        if not result['is_valid']:
            raise ValueError('; '.join(result['errors']))
        return v
    
    @validator('email')
    def validate_email_field(cls, v):
        result = AuthValidator.validate_email(v)
        if not result['is_valid']:
            raise ValueError('; '.join(result['errors']))
        return v
    
    @validator('password')
    def validate_password_field(cls, v):
        result = AuthValidator.validate_password(v)
        if not result['is_valid']:
            raise ValueError('; '.join(result['errors']))
        return v
    
    @validator('phone')
    def validate_phone_field(cls, v):
        if v:
            result = AuthValidator.validate_phone(v)
            if not result['is_valid']:
                raise ValueError('; '.join(result['errors']))
            return result['clean_phone']
        return v

class ChangePasswordRequest(BaseModel):
    """修改密码请求模型"""
    old_password: str
    new_password: str
    
    @validator('new_password')
    def validate_new_password(cls, v):
        result = AuthValidator.validate_password(v)
        if not result['is_valid']:
            raise ValueError('; '.join(result['errors']))
        return v