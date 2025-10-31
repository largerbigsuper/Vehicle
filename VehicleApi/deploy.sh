#!/bin/bash

echo "=== 懂摩帝 API 部署脚本 ==="

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "错误: Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "错误: Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

echo "1. 停止现有服务..."
docker-compose down

echo "2. 构建镜像..."
docker-compose build

echo "3. 启动服务..."
docker-compose up -d

echo "4. 等待数据库启动..."
sleep 10

echo "5. 初始化数据..."
docker-compose exec api python scripts/init_data.py

echo "6. 检查服务状态..."
docker-compose ps

echo ""
echo "=== 部署完成 ==="
echo "API 文档: http://localhost:8000/docs"
echo "健康检查: http://localhost:8000/health"
echo "管理员账号: admin / admin123"
echo ""
echo "查看日志: docker-compose logs -f"
echo "停止服务: docker-compose down"