from typing import Dict, List, Type, Callable, Any
from collections import defaultdict
import asyncio
from .types import BaseEvent
from ..logging import get_logger

logger = get_logger(__name__)

class EventBus:
    """事件总线"""
    
    def __init__(self):
        self._handlers: Dict[Type[BaseEvent], List[Callable]] = defaultdict(list)
        self._async_handlers: Dict[Type[BaseEvent], List[Callable]] = defaultdict(list)
    
    def subscribe(self, event_type: Type[BaseEvent], handler: Callable[[BaseEvent], None]):
        """订阅同步事件"""
        self._handlers[event_type].append(handler)
        logger.info(f"Subscribed handler {handler.__name__} to event {event_type.__name__}")
    
    def subscribe_async(self, event_type: Type[BaseEvent], handler: Callable[[BaseEvent], None]):
        """订阅异步事件"""
        self._async_handlers[event_type].append(handler)
        logger.info(f"Subscribed async handler {handler.__name__} to event {event_type.__name__}")
    
    def publish(self, event: BaseEvent):
        """发布同步事件"""
        event_type = type(event)
        handlers = self._handlers.get(event_type, [])
        
        logger.info(f"Publishing event {event_type.__name__} with {len(handlers)} handlers")
        
        for handler in handlers:
            try:
                handler(event)
            except Exception as e:
                logger.error(f"Error in event handler {handler.__name__}: {str(e)}")
    
    async def publish_async(self, event: BaseEvent):
        """发布异步事件"""
        event_type = type(event)
        handlers = self._async_handlers.get(event_type, [])
        
        logger.info(f"Publishing async event {event_type.__name__} with {len(handlers)} handlers")
        
        tasks = []
        for handler in handlers:
            try:
                if asyncio.iscoroutinefunction(handler):
                    tasks.append(handler(event))
                else:
                    # 包装同步函数为异步
                    tasks.append(asyncio.create_task(asyncio.to_thread(handler, event)))
            except Exception as e:
                logger.error(f"Error creating task for handler {handler.__name__}: {str(e)}")
        
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
    
    def unsubscribe(self, event_type: Type[BaseEvent], handler: Callable):
        """取消订阅"""
        if handler in self._handlers[event_type]:
            self._handlers[event_type].remove(handler)
        if handler in self._async_handlers[event_type]:
            self._async_handlers[event_type].remove(handler)
    
    def clear(self):
        """清空所有订阅"""
        self._handlers.clear()
        self._async_handlers.clear()

# 全局事件总线实例
_event_bus = EventBus()

def get_event_bus() -> EventBus:
    """获取全局事件总线实例"""
    return _event_bus