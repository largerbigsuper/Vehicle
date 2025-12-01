import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useUser } from '../../contexts/UserContext';
import { authApi } from '../../utils/api';
import styles from './styles.module.css';

interface LoginForm {
  username: string;
  password: string;
}

interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}



const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  
  // 获取重定向目标页面
  const from = (location.state as any)?.from?.pathname || '/home';

  const [loginForm, setLoginForm] = useState<LoginForm>({
    username: '',
    password: ''
  });

  const [registerForm, setRegisterForm] = useState<RegisterForm>({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const { login } = useAuth();
  const { fetchUser } = useUser();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await login(loginForm.username, loginForm.password);
      await fetchUser(); // 更新用户信息
      setMessage('登录成功！');
      setTimeout(() => navigate(from, { replace: true }), 1000);
    } catch (error: any) {
      setMessage(error.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (registerForm.password !== registerForm.confirmPassword) {
      setMessage('两次输入的密码不一致');
      setLoading(false);
      return;
    }

    try {
      const response = await authApi.register({
        username: registerForm.username,
        email: registerForm.email,
        password: registerForm.password,
      });

      if (response.success) {
        setMessage('注册成功！请登录');
        setIsLogin(true);
        setRegisterForm({
          username: '',
          email: '',
          password: '',
          confirmPassword: ''
        });
      } else {
        setMessage(response.message || '注册失败');
      }
    } catch (error: any) {
      setMessage(error.message || '网络错误，请稍后重试');
      console.error('Register error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.formCard}>
        <div>
          <h2 className={styles.title}>
            {isLogin ? '登录账户' : '注册账户'}
          </h2>
          <p className={styles.subtitle}>
            {isLogin ? '还没有账户？' : '已有账户？'}
            <button
              type="button"
              className={styles.switchButton}
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage('');
              }}
            >
              {isLogin ? '立即注册' : '立即登录'}
            </button>
          </p>
        </div>

        {message && (
          <div className={`${styles.message} ${
            message.includes('成功') ? styles.messageSuccess : styles.messageError
          }`}>
            {message}
          </div>
        )}

        {isLogin ? (
          <form className={styles.form} onSubmit={handleLogin}>
            <div className={styles.formGroup}>
              <label htmlFor="username" className={styles.label}>
                用户名
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className={styles.input}
                placeholder="请输入用户名"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="password" className={styles.label}>
                密码
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className={styles.input}
                placeholder="请输入密码"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={styles.submitButton}
            >
              {loading && <span className={styles.loading}></span>}
              {loading ? '登录中...' : '登录'}
            </button>
          </form>
        ) : (
          <form className={styles.form} onSubmit={handleRegister}>
            <div className={styles.formGroup}>
              <label htmlFor="reg-username" className={styles.label}>
                用户名
              </label>
              <input
                id="reg-username"
                name="username"
                type="text"
                required
                className={styles.input}
                placeholder="请输入用户名"
                value={registerForm.username}
                onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="email" className={styles.label}>
                邮箱
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className={styles.input}
                placeholder="请输入邮箱"
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="reg-password" className={styles.label}>
                密码
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                required
                className={styles.input}
                placeholder="请输入密码"
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="confirm-password" className={styles.label}>
                确认密码
              </label>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                required
                className={styles.input}
                placeholder="请再次输入密码"
                value={registerForm.confirmPassword}
                onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={styles.submitButton}
            >
              {loading && <span className={styles.loading}></span>}
              {loading ? '注册中...' : '注册'}
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={() => navigate('/home')}
          className={styles.backButton}
        >
          返回首页
        </button>
      </div>
    </div>
  );
};

export default LoginPage;