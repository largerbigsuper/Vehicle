from typing import Dict, List, Any, Type
from .rules import ValidationRule, ValidationResult

class BusinessValidator:
    """业务验证器"""
    
    def __init__(self):
        self._rules: Dict[str, List[ValidationRule]] = {}
    
    def add_rule(self, field_name: str, rule: ValidationRule):
        """添加验证规则"""
        if field_name not in self._rules:
            self._rules[field_name] = []
        self._rules[field_name].append(rule)
    
    def add_rules(self, field_name: str, rules: List[ValidationRule]):
        """批量添加验证规则"""
        for rule in rules:
            self.add_rule(field_name, rule)
    
    def validate(self, data: Dict[str, Any], context: Dict[str, Any] = None) -> ValidationResult:
        """执行验证"""
        all_errors = []
        all_warnings = []
        
        for field_name, rules in self._rules.items():
            field_value = data.get(field_name)
            
            for rule in rules:
                result = rule.validate(field_value, context)
                if not result.is_valid:
                    all_errors.extend(result.errors)
                all_warnings.extend(result.warnings)
        
        return ValidationResult(
            is_valid=len(all_errors) == 0,
            errors=all_errors,
            warnings=all_warnings
        )
    
    def validate_field(self, field_name: str, value: Any, context: Dict[str, Any] = None) -> ValidationResult:
        """验证单个字段"""
        if field_name not in self._rules:
            return ValidationResult(True, [])
        
        all_errors = []
        all_warnings = []
        
        for rule in self._rules[field_name]:
            result = rule.validate(value, context)
            if not result.is_valid:
                all_errors.extend(result.errors)
            all_warnings.extend(result.warnings)
        
        return ValidationResult(
            is_valid=len(all_errors) == 0,
            errors=all_errors,
            warnings=all_warnings
        )
    
    def clear_rules(self, field_name: str = None):
        """清除验证规则"""
        if field_name:
            self._rules.pop(field_name, None)
        else:
            self._rules.clear()

class ValidatorRegistry:
    """验证器注册中心"""
    
    def __init__(self):
        self._validators: Dict[Type, BusinessValidator] = {}
    
    def register(self, model_type: Type, validator: BusinessValidator):
        """注册验证器"""
        self._validators[model_type] = validator
    
    def get_validator(self, model_type: Type) -> BusinessValidator:
        """获取验证器"""
        return self._validators.get(model_type)
    
    def validate(self, model_type: Type, data: Dict[str, Any], context: Dict[str, Any] = None) -> ValidationResult:
        """执行验证"""
        validator = self.get_validator(model_type)
        if validator:
            return validator.validate(data, context)
        return ValidationResult(True, [])

# 全局验证器注册中心
_validator_registry = ValidatorRegistry()

def get_validator_registry() -> ValidatorRegistry:
    """获取全局验证器注册中心"""
    return _validator_registry