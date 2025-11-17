"""
开发服务器启动脚本
"""

import uvicorn
import sys
import os
import asyncio
import logging

# 添加项目路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.health_check import startup_health_check

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

async def main():
    """主启动函数"""
    logger.info("启动Vehicle API开发服务器...")
    
    # 执行健康检查
    health_ok = await startup_health_check()
    
    if not health_ok:
        logger.error("服务依赖检查失败，请确保MySQL和Redis服务正在运行")
        logger.error("提示：可以运行 'docker-compose up -d db redis' 启动依赖服务")
        sys.exit(1)
    
    logger.info("所有依赖服务正常，启动API服务器...")
    logger.info("访问 http://localhost:8000/docs 查看API文档")
    
    # 启动服务器
    config = uvicorn.Config(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        log_level="info"
    )
    server = uvicorn.Server(config)
    await server.serve()

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("服务器已停止")
    except Exception as e:
        logger.error(f"启动失败: {str(e)}")
        sys.exit(1)