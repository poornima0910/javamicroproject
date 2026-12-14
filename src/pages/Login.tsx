import { useState } from 'react';
import { CircleParking, Lock, User, Info, Loader2 } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string, password: string) => boolean;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    setSubmitting(true);
    // simulate a short check so the button feedback is visible
    setTimeout(() => {
      const ok = onLogin(username, password);
      if (!ok) setError('Invalid credentials. Use the demo credentials shown below.');
      setSubmitting(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, #2563eb 0, transparent 40%), radial-gradient(circle at 80% 70%, #1e40af 0, transparent 45%)',
        }}
      />
      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/40">
            <CircleParking size={32} className="text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mt-4 tracking-wide">
            SMART PARK
          </h1>
          <p className="text-navy-300 text-sm mt-1">Smart Parking Lot Management System</p>
        </div>

        <form onSubmit={onSubmit} className="card p-7 space-y-5" noValidate>
          <h2 className="font-display font-semibold text-navy-900 text-lg">Admin Login</h2>

          <div>
            <label className="label" htmlFor="username">Username</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="username"
                className="input pl-10"
                placeholder="Enter username"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError(null);
                }}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="password">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type="password"
                className="input pl-10"
                placeholder="Enter password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
            {submitting ? 'Signing in...' : 'Login'}
          </button>

          <div className="flex items-start gap-2.5 rounded-lg bg-blue-50 border border-blue-200 p-3.5 text-xs text-blue-800">
            <Info size={15} className="shrink-0 mt-0.5" />
            <span>
              <b>Demonstration credentials</b> (for this college project): username{' '}
              <b>admin</b>, password <b>admin123</b>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
