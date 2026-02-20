import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../lib/api';
import { FirebaseNotice } from '../components/FirebaseNotice';

export const AuthPage = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [favoriteSports, setFavoriteSports] = useState('volleyball');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'register') {
        await authApi.register(email, password, {
          displayName,
          city,
          avatarUrl: '',
          favoriteSports: favoriteSports.split(',').map((x) => x.trim()) as any
        });
      } else {
        await authApi.login(email, password);
      }
      navigate('/app');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-md space-y-3">
        <FirebaseNotice />
        <form className="card w-full space-y-3" onSubmit={submit}>
          <h1 className="text-2xl font-bold">{mode === 'login' ? 'Login' : 'Register'}</h1>
          <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {mode === 'register' && (
            <>
              <input className="input" placeholder="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              <input className="input" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
              <input className="input" placeholder="Favorite sports comma-separated" value={favoriteSports} onChange={(e) => setFavoriteSports(e.target.value)} />
            </>
          )}
          {error && <p className="text-sm text-rose-300">{error}</p>}
          <button className="btn-primary w-full" type="submit">Continue</button>
          <button type="button" className="btn-secondary w-full" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            Switch to {mode === 'login' ? 'Register' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};
