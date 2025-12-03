# 标准库
from datetime import datetime
import logging
import os
import uuid

# 第三方库
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# 本地应用
from .core.middleware import AuthMiddleware, SessionCleanupMiddleware, RateLimitMiddleware
from .core.middleware.performance_monitor import PerformanceMonitorMiddleware

from .routers import health, monitoring
from .routers.v1 import v1_router
from .core.routes import get_route_summary
from .core.handlers.exception_handler import register_exception_handlers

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
# 1. 性能监控中间件
app.add_middleware(PerformanceMonitorMiddleware, slow_request_threshold=1.0)

# 2. 速率限制中间件
app.add_middleware(RateLimitMiddleware, requests_per_minute=120)

# 3. 认证中间件
# app.add_middleware(AuthMiddleware, excluded_paths=[
#     "/docs", "/redoc", "/openapi.json", "/", "/health", "/api/health", "/api/routes",
#     "/api/auth/login", "/api/auth/register", "/api/auth/refresh", "/api/auth/validate-password",
#     "/static", "/favicon.ico"
# ])

# 4. 会话清理中间件
app.add_middleware(SessionCleanupMiddleware, cleanup_interval=3600)

# 5. CORS中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://localhost:5173", 
        "http://localhost:8080",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 6. 请求ID和时间戳中间件
@app.middleware("http")
async def add_request_metadata(request: Request, call_next):
    request_id = str(uuid.uuid4())
    timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    request.state.request_id = request_id
    request.state.timestamp = timestamp
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response

# 注册路由
app.include_router(health.router, prefix="/api", tags=["健康检查"])
app.include_router(monitoring.router, prefix="/api", tags=["系统监控"])

# 版本化API路由
app.include_router(v1_router)

# 注册全局异常处理器
register_exception_handlers(app)

# 静态文件服务
import os
static_dir = "static"
if not os.path.exists(static_dir):
    os.makedirs(static_dir)
app.mount("/static", StaticFiles(directory=static_dir), name="static")

@app.get("/")
async def read_root():
    """根路径"""
    return {
        "name": "懂摩帝 API",
        "version": "1.0.0",
        "description": "两轮电动车信息资讯与交易平台",
        "status": "running"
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

@app.get("/api/version")
async def get_version_info():
    """获取API版本信息"""
    from .core.versioning import version_info
    return version_info()

@app.get("/api/uuid")
async def generate_uuid():
    """生成UUID"""
    return {"uuid": str(uuid.uuid4())}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)