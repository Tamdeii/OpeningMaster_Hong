import { useState } from 'react';
import { login, register, type UserProfile } from '../api/client';

interface Props {
  open: boolean;
  locale: 'en' | 'vi';
  onClose: () => void;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onGuest: () => void;
}

export function AuthModal({ open, locale, onClose, onAuthenticated, onGuest }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;
  const submit = async () => {
    setError('');
    try {
      const result = mode === 'login'
        ? await login(username, password)
        : await register(username, password);
      onAuthenticated(result.token, result.user);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Request failed');
    }
  };
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="card auth-modal">
        <h2>{mode === 'login' ? (locale === 'vi' ? 'Đăng nhập' : 'Sign in') : (locale === 'vi' ? 'Tạo tài khoản' : 'Create account')}</h2>
        <input className="auth-input" value={username} onChange={(event)=>setUsername(event.target.value)} placeholder={locale === 'vi' ? 'Tên đăng nhập' : 'Username'} />
        <input className="auth-input" type="password" value={password} onChange={(event)=>setPassword(event.target.value)} placeholder={locale === 'vi' ? 'Mật khẩu' : 'Password'} />
        {error && <p className="auth-error">{error}</p>}
        <button className="primary-cta auth-action" onClick={submit}>{mode === 'login' ? (locale === 'vi' ? 'Đăng nhập' : 'Sign in') : (locale === 'vi' ? 'Đăng ký' : 'Register')}</button>
        <button className="secondary-cta auth-action" onClick={()=>setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? (locale === 'vi' ? 'Tạo tài khoản' : 'Create account') : (locale === 'vi' ? 'Đã có tài khoản' : 'Sign in instead')}
        </button>
        <button className="auth-link" onClick={onGuest}>{locale === 'vi' ? 'Tiếp tục dưới dạng khách' : 'Continue as guest'}</button>
        <button className="auth-close" onClick={onClose}>×</button>
      </div>
    </div>
  );
}
