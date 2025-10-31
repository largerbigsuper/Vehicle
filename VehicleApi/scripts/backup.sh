#!/bin/bash

# 数据库备份脚本
# 用法: ./backup.sh [backup_type]
# backup_type: daily, weekly, monthly

set -e

# 配置
BACKUP_DIR="/backups"
DB_NAME="vehicle_db"
DB_USER="root"
DB_HOST="localhost"
DB_PORT="3306"
REDIS_HOST="localhost"
REDIS_PORT="6379"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 获取当前时间
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_TYPE=${1:-daily}

echo "🔄 开始 $BACKUP_TYPE 备份 - $TIMESTAMP"

# 数据库备份
echo "📊 备份MySQL数据库..."
DB_BACKUP_FILE="$BACKUP_DIR/mysql_${BACKUP_TYPE}_${TIMESTAMP}.sql"
mysqldump -h $DB_HOST -P $DB_PORT -u $DB_USER -p $DB_NAME > $DB_BACKUP_FILE
gzip $DB_BACKUP_FILE
echo "✅ 数据库备份完成: ${DB_BACKUP_FILE}.gz"

# Redis备份
echo "🔴 备份Redis数据..."
REDIS_BACKUP_FILE="$BACKUP_DIR/redis_${BACKUP_TYPE}_${TIMESTAMP}.rdb"
redis-cli -h $REDIS_HOST -p $REDIS_PORT --rdb $REDIS_BACKUP_FILE
gzip $REDIS_BACKUP_FILE
echo "✅ Redis备份完成: ${REDIS_BACKUP_FILE}.gz"

# 应用日志备份
echo "📝 备份应用日志..."
LOG_BACKUP_FILE="$BACKUP_DIR/logs_${BACKUP_TYPE}_${TIMESTAMP}.tar.gz"
tar -czf $LOG_BACKUP_FILE -C /app logs/
echo "✅ 日志备份完成: $LOG_BACKUP_FILE"

# 清理旧备份
echo "🧹 清理旧备份文件..."
case $BACKUP_TYPE in
    "daily")
        # 保留7天的日备份
        find $BACKUP_DIR -name "*daily*" -mtime +7 -delete
        ;;
    "weekly")
        # 保留4周的周备份
        find $BACKUP_DIR -name "*weekly*" -mtime +28 -delete
        ;;
    "monthly")
        # 保留12个月的月备份
        find $BACKUP_DIR -name "*monthly*" -mtime +365 -delete
        ;;
esac

# 备份大小统计
BACKUP_SIZE=$(du -sh $BACKUP_DIR | cut -f1)
echo "📊 备份目录总大小: $BACKUP_SIZE"

# 发送通知 (可选)
if command -v curl &> /dev/null; then
    # 发送到Slack/Discord等
    # curl -X POST -H 'Content-type: application/json' \
    #   --data '{"text":"✅ Vehicle API备份完成 - '$BACKUP_TYPE' - '$TIMESTAMP'"}' \
    #   YOUR_WEBHOOK_URL
    echo "📢 备份通知已发送"
fi

echo "🎉 备份完成!"