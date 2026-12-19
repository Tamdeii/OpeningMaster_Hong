import { useEffect, useState, type FormEvent } from 'react';
import { deleteProfile, updateProfile, type UserProfile } from '../api/client';
import type { Locale } from '../types/chess';

interface Props {
  open: boolean;
  locale: Locale;
  token: string;
  user: UserProfile;
  onClose: () => void;
  onUpdated: (user: UserProfile) => void;
  onDeleted: () => void;
}

export function ProfileModal({ open, locale, token, user, onClose, onUpdated, onDeleted }: Props) {
  const [username, setUsername] = useState(user.username);
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setUsername(user.username);
    setName(user.name);
    setCurrentPassword('');
    setNewPassword('');
    setDeletePassword('');
    setConfirmation('');
    setError('');
    setNotice('');
  }, [open, user.id]);

  if (!open) return null;

  const saveChanges = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const updated = await updateProfile(token, {
        username: username.trim(),
        name: name.trim(),
        currentPassword,
        newPassword: newPassword || undefined,
      });
      setUsername(updated.username);
      setName(updated.name);
      onUpdated(updated);
      setCurrentPassword('');
      setNewPassword('');
      setNotice(locale === 'vi' ? 'Đã cập nhật hồ sơ.' : 'Profile updated.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  };

  const removeProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (confirmation !== user.username) {
      setError(locale === 'vi' ? 'Nhập đúng tên đăng nhập để xác nhận.' : 'Enter your exact username to confirm.');
      return;
    }
    setBusy(true);
    try {
      await deleteProfile(token, deletePassword);
      onDeleted();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <div className="card profile-modal">
        <button className="auth-close" type="button" onClick={onClose} aria-label={locale === 'vi' ? 'Đóng' : 'Close'}>×</button>
        <h2 id="profile-title">{locale === 'vi' ? 'Hồ sơ cá nhân' : 'Profile settings'}</h2>
        <form className="profile-form" onSubmit={saveChanges}>
          <label className="profile-label">
            {locale === 'vi' ? 'Tên hiển thị' : 'Name'}
            <input className="auth-input" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required />
          </label>
          <label className="profile-label">
            {locale === 'vi' ? 'Tên đăng nhập' : 'Username'}
            <input className="auth-input" value={username} onChange={(event) => setUsername(event.target.value)} minLength={3} required autoComplete="username" />
          </label>
          <label className="profile-label">
            {locale === 'vi' ? 'Mật khẩu hiện tại' : 'Current password'}
            <input className="auth-input" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required autoComplete="current-password" />
          </label>
          <label className="profile-label">
            {locale === 'vi' ? 'Mật khẩu mới (để trống nếu không đổi)' : 'New password (leave blank to keep current)'}
            <input className="auth-input" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={6} autoComplete="new-password" />
          </label>
          <button className="primary-cta auth-action" type="submit" disabled={busy}>
            {locale === 'vi' ? 'Lưu thay đổi' : 'Save changes'}
          </button>
        </form>

        <form className="profile-danger" onSubmit={removeProfile}>
          <h3>{locale === 'vi' ? 'Xóa hồ sơ' : 'Delete profile'}</h3>
          <p>{locale === 'vi' ? 'Thao tác này sẽ xóa tài khoản và tiến độ đã lưu.' : 'This permanently deletes your account and saved progress.'}</p>
          <label className="profile-label">
            {locale === 'vi' ? 'Mật khẩu hiện tại' : 'Current password'}
            <input className="auth-input" type="password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} required autoComplete="current-password" />
          </label>
          <label className="profile-label">
            {locale === 'vi' ? `Nhập "${user.username}" để xác nhận` : `Type "${user.username}" to confirm`}
            <input className="auth-input" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required />
          </label>
          <button className="danger-cta auth-action" type="submit" disabled={busy || !deletePassword || confirmation !== user.username}>
            {locale === 'vi' ? 'Xóa hồ sơ vĩnh viễn' : 'Delete profile permanently'}
          </button>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="profile-notice" role="status">{notice}</p>}
      </div>
    </div>
  );
}
