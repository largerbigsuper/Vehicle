"""
WSGI config for PythonAnywhere deployment
"""
import sys
import os

# Add your project directory to Python path
path = '/home/vehicle/vehicle-api'  # 替换为你的用户名
if path not in sys.path:
    sys.path.insert(0, path)

# Set environment variables
os.environ.setdefault('ENVIRONMENT', 'production')

from asgiref.wsgi import WsgiToAsgi
from app.main import app

# Convert ASGI app to WSGI
application = WsgiToAsgi(app)