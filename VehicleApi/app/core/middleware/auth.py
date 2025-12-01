# 标准库
import logging
import time
from typing import Callable

# 第三方库
from fastapi import Request, Response
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.middleware.base import BaseHTTPMiddleware

# 本地应用
from ...core.auth.session import SessionManager
from ...database import get_async_db
logger = logging.getLogger(__name__)

class AuthMiddleware(BaseHTTPMiddleware):
    """认证中间件"""
    
    def __init__(self, app, excluded_paths: list = None):
        super().__init__(app)
        self.excluded_paths = excluded_paths or [
            "/docs", "/redoc", "/openapi.json", "/health",
            "/auth/login", "/auth/register", "/auth/refresh"
        ]
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """处理请求"""
        start_time = time.time()
        
        # 获取客户端信息
        client_ip = self._get_client_ip(request)
        user_agent = request.headers.get("user-agent", "")
        
        # 添加到请求状态
        request.state.client_ip = client_ip
        request.state.user_agent = user_agent
        request.state.start_time = start_time
        
        # 检查是否需要认证
        if self._should_skip_auth(request.url.path):
            response = await call_next(request)
        else:
            # 执行认证检查
            auth_result = await self._check_authentication(request)
            if auth_result["success"]:
                request.state.current_user = auth_result.get("user")
                request.state.session_id = auth_result.get("session_id")
                response = await call_next(request)
            else:
                # 认证失败，返回401
                response = Response(
                    content=auth_result["error"],
                    status_code=401,
                    headers={"WWW-Authenticate": "Bearer"}
                )
        
        # 记录请求日志
        process_time = time.time() - start_time
        await self._log_request(request, response, process_time)
        
        # 添加安全头
        self._add_security_headers(response)
        
        return response
    
    def _get_client_ip(self, request: Request) -> str:
        """获取客户端真实IP"""
        # 检查代理头
        forwarded_for = request.headers.get("x-forwarded-for")
        if forwarded_for:
            return forwarded_for.split(",")[0].strip()
        
        real_ip = request.headers.get("x-real-ip")
        if real_ip:
            return real_ip
        
        return request.client.host if request.client else "unknown"
    
    def _should_skip_auth(self, path: str) -> bool:
        """检查是否跳过认证"""
        # 直接跳过所有非/api路径（包括文档和静态资源）
        if not path.startswith("/api/"):
            return True
            
        return any(path.startswith(excluded) or path == excluded for excluded in self.excluded_paths)
    
    async def _check_authentication(self, request: Request) -> dict:
        """检查认证状态"""
        try:
            # 获取Authorization头
            auth_header = request.headers.get("authorization")
            if not auth_header or not auth_header.startswith("Bearer "):
                return {"success": False, "error": "Missing or invalid authorization header"}
            
            # 中间件中不做具体的token验证，只检查格式
            # 具体的认证逻辑由FastAPI的依赖注入系统处理
            return {"success": True}
            
        except Exception as e:
            logger.error(f"Authentication error: {str(e)}")
            return {"success": False, "error": "Authentication failed"}
    
    async def _log_request(self, request: Request, response: Response, process_time: float):
        """记录请求日志"""
        try:
            log_data = {
                "method": request.method,
                "url": str(request.url),
                "status_code": response.status_code,
                "process_time": round(process_time, 4),
                "client_ip": getattr(request.state, "client_ip", "unknown"),
                "user_agent": getattr(request.state, "user_agent", ""),
                "user_id": getattr(request.state, "current_user", {}).get("user_id") if hasattr(request.state, "current_user") else None
            }
            
            if response.status_code >= 400:
                logger.warning(f"Request failed: {log_data}")
            else:
                logger.info(f"Request completed: {log_data}")
                
        except Exception as e:
            logger.error(f"Failed to log request: {str(e)}")
    
    def _add_security_headers(self, response: Response):
        """添加安全头"""
        # 防止点击劫持
        response.headers["X-Frame-Options"] = "DENY"
        
        # 防止MIME类型嗅探
        response.headers["X-Content-Type-Options"] = "nosniff"
        
        # XSS保护
        response.headers["X-XSS-Protection"] = "1; mode=block"
        
        # 引用策略
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        # 内容安全策略
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        
        # HSTS (仅在HTTPS时)
        if hasattr(response, 'url') and str(response.url).startswith('https'):
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

class SessionCleanupMiddleware(BaseHTTPMiddleware):
    """会话清理中间件"""
    
    def __init__(self, app, cleanup_interval: int = 3600):
        super().__init__(app)
        self.cleanup_interval = cleanup_interval  # 清理间隔（秒）
        self.last_cleanup = time.time()
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """处理请求并定期清理过期会话"""
        # 检查是否需要清理
        current_time = time.time()
        if current_time - self.last_cleanup > self.cleanup_interval:
            await self._cleanup_expired_sessions()
            self.last_cleanup = current_time
        
        response = await call_next(request)
        return response
    
    async def _cleanup_expired_sessions(self):
        """清理过期会话"""
        try:
            async for db in get_async_db():
                session_manager = SessionManager(db)
                cleaned_count = await session_manager.cleanup_expired_sessions()
                
                if cleaned_count > 0:
                    logger.info(f"Cleaned up {cleaned_count} expired sessions")
                
                break
            
        except Exception as e:
            logger.error(f"Failed to cleanup expired sessions: {str(e)}")

class RateLimitMiddleware(BaseHTTPMiddleware):
    """简单的速率限制中间件"""
    
    def __init__(self, app, requests_per_minute: int = 60):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute
        self.request_counts = {}  # IP -> (count, window_start)
        self.window_size = 60  # 1分钟窗口
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """处理请求并检查速率限制"""
        client_ip = self._get_client_ip(request)
        current_time = time.time()
        
        # 清理过期的计数
        self._cleanup_old_counts(current_time)
        
        # 检查速率限制
        if self._is_rate_limited(client_ip, current_time):
            return Response(
                content="Rate limit exceeded. Please try again later.",
                status_code=429,
                headers={"Retry-After": "60"}
            )
        
        # 记录请求
        self._record_request(client_ip, current_time)
        
        response = await call_next(request)
        return response
    
    def _get_client_ip(self, request: Request) -> str:
        """获取客户端IP"""
        forwarded_for = request.headers.get("x-forwarded-for")
        if forwarded_for:
            return forwarded_for.split(",")[0].strip()
        return request.client.host if request.client else "unknown"
    
    def _cleanup_old_counts(self, current_time: float):
        """清理过期的计数"""
        expired_ips = [
            ip for ip, (count, window_start) in self.request_counts.items()
            if current_time - window_start > self.window_size
        ]
        
        for ip in expired_ips:
            del self.request_counts[ip]
    
    def _is_rate_limited(self, client_ip: str, current_time: float) -> bool:
        """检查是否超过速率限制"""
        if client_ip not in self.request_counts:
            return False
        
        count, window_start = self.request_counts[client_ip]
        
        # 检查是否在同一时间窗口内
        if current_time - window_start <= self.window_size:
            return count >= self.requests_per_minute
        
        return False
    
    def _record_request(self, client_ip: str, current_time: float):
        """记录请求"""
        if client_ip in self.request_counts:
            count, window_start = self.request_counts[client_ip]
            
            # 如果在同一时间窗口内，增加计数
            if current_time - window_start <= self.window_size:
                self.request_counts[client_ip] = (count + 1, window_start)
            else:
                # 新的时间窗口
                self.request_counts[client_ip] = (1, current_time)
        else:
            # 新IP
            self.request_counts[client_ip] = (1, current_time)