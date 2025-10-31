@echo off
echo === 懂摩帝 API 部署脚本 ===

REM 检查Docker是否安装
docker --version >nul 2>&1
if errorlevel 1 (
    echo 错误: Docker 未安装，请先安装 Docker
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo 错误: Docker Compose 未安装，请先安装 Docker Compose
    pause
    exit /b 1
)

echo 1. 停止现有服务...
docker-compose down

echo 2. 构建镜像...
docker-compose build

echo 3. 启动服务...
docker-compose up -d

echo 4. 等待数据库启动...
timeout /t 10 /nobreak >nul

echo 5. 初始化数据...
docker-compose exec api python scripts/init_data.py

echo 6. 检查服务状态...
docker-compose ps

echo.
echo === 部署完成 ===
echo API 文档: http://localhost:8000/docs
echo 健康检查: http://localhost:8000/health
echo 管理员账号: admin / admin123
echo.
echo 查看日志: docker-compose logs -f
echo 停止服务: docker-compose down
pause