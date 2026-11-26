import { useState, type FormEvent } from 'react';
import { adminApi } from '../lib/adminApi';
import { ui } from './adminUi';

export default function AdminLogin({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError('');
    try {
      await adminApi.login(password);
      setPassword('');
      onDone();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '로그인하지 못했어요.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={ui.card}>
      <label className={ui.label}>
        비밀번호
        <input
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={ui.input}
        />
      </label>
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}
      <button type="submit" className={`${ui.primary} w-full`} disabled={!password || busy}>
        {busy ? '확인하는 중…' : '로그인'}
      </button>
    </form>
  );
}
