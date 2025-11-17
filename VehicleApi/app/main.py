from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import uuid
import logging
import os
from .middleware.auth import AuthMiddleware, SessionCleanupMiddleware, RateLimitMiddleware

from .routers import auth as auth, user, vehicles as vehicles

# 导入路由
from .routers import (
    roles,
    permissions,
    news, 
    second_hand, 
    maintenance, 
    modification, 
    monitoring
)
from .core.routes import get_route_summary

# 基础配置
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="API",
    description="两轮电动车信息资讯与交易平台后端API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# 添加中间件
# 1. 速率限制中间件
app.add_middleware(RateLimitMiddleware, requests_per_minute=120)

# 2. 认证中间件
# app.add_middleware(AuthMiddleware, excluded_paths=[
#     "/docs", "/redoc", "/openapi.json", "/", "/health", "/api/health", "/api/routes",
#     "/api/auth/login", "/api/auth/register", "/api/auth/refresh", "/api/auth/validate-password",
#     "/static", "/favicon.ico"
# ])

# 3. 会话清理中间件
app.add_middleware(SessionCleanupMiddleware, cleanup_interval=3600)

# 4. CORS中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://localhost:5173", 
        "http://localhost:8080",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 5. 请求ID中间件
@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = str(uuid.uuid4())
    request.state.request_id = request_id
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response

# 注册路由
app.include_router(auth.router, prefix="/api", tags=["认证授权"])
app.include_router(user.router, prefix="/api", tags=["用户管理"])
app.include_router(roles.router, prefix="/api", tags=["角色管理"])
app.include_router(permissions.router, prefix="/api", tags=["权限管理"])
app.include_router(vehicles.router, prefix="/api", tags=["车辆管理"])
app.include_router(news.router, prefix="/api", tags=["新闻资讯"])
app.include_router(second_hand.router, prefix="/api", tags=["二手车交易"])
app.include_router(maintenance.router, prefix="/api", tags=["维护指南"])
app.include_router(modification.router, prefix="/api", tags=["改装知识"])
app.include_router(monitoring.router, prefix="/api", tags=["系统监控"])

@app.get("/")
async def read_root():
    """根路径"""
    return {
        "name": "懂摩帝 API",
        "version": "1.0.0",
        "description": "两轮电动车信息资讯与交易平台",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    """健康检查"""
    from .core.health_check import check_database, check_redis
    
    db_status = await check_database()
    redis_status = await check_redis()
    
    overall_status = "healthy" if db_status and redis_status else "unhealthy"
    
    return {
        "status": overall_status,
        "timestamp": datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        "services": {
            "database": "ok" if db_status else "error",
            "redis": "ok" if redis_status else "error"
        }
    }

@app.get("/api/health")
async def api_health_check():
    """API健康检查"""
    return {
        "status": "healthy",
        "service": "Vehicle API",
        "version": "1.0.0",
        "timestamp": datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }

@app.get("/api/routes")
async def get_api_routes():
    """获取API路由列表"""
    return {
        "service": "懂摩帝 API",
        "version": "1.0.0",
        "base_url": "/api",
        "documentation": {
            "swagger": "/docs",
            "redoc": "/redoc"
        },
        "routes": get_route_summary(),
        "timestamp": datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }