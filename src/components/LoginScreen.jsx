import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { loginWithGoogle, loginWithEmail, registerWithEmail } from '../services/firebase';
import AppIcon from './AppIcon';
import InstallApp from './InstallApp';

const LoginScreen = ({ onLogin, theme, onToggleTheme }) => {
  const [loginMode, setLoginMode] = useState('login');
  const [authData, setAuthData] = useState({
    email: '',
    password: '',
    displayName: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async () => {
    if (!authData.email || !authData.password) {
      setError('Preencha email e senha');
      return;
    }

    if (loginMode === 'register' && !authData.displayName) {
      setError('Preencha seu nome');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (loginMode === 'register') {
        await registerWithEmail(authData.email, authData.password, authData.displayName);
      } else {
        await loginWithEmail(authData.email, authData.password);
      }
      // Não precisa chamar onLogin - o useAuth detecta automaticamente
    } catch (error) {
      console.error('Erro:', error);
      if (error.code === 'auth/email-already-in-use') {
        setError('Este email já está em uso');
      } else if (error.code === 'auth/weak-password') {
        setError('Senha muito fraca. Use pelo menos 6 caracteres');
      } else if (error.code === 'auth/invalid-email') {
        setError('Email inválido');
      } else if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        setError('Email ou senha incorretos');
      } else if (error.code === 'auth/invalid-credential') {
        setError('Credenciais inválidas. Verifique email e senha');
      } else {
        setError('Erro ao fazer login. Tente novamente');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await loginWithGoogle();
      onLogin(user);
    } catch (error) {
      console.error('Erro:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        setError('Login cancelado');
      } else {
        setError('Erro ao fazer login com Google');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="surface-raised w-full max-w-md min-w-0 p-6 sm:p-8 relative">
        <button
          onClick={onToggleTheme}
          className="icon-button absolute top-4 right-4"
          aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        <div className="text-center mb-8 px-8">
          <div className="flex justify-center mb-4"><AppIcon size={76} /></div>
          <h1 className="text-3xl sm:text-4xl font-black mb-1">Diário de Jogos</h1>
          <p className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>O que você jogou, o que você achou</p>
        </div>

        <div className="flex gap-2 mb-6 p-1 rounded-full" style={{ background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
          <button
            onClick={() => { setLoginMode('login'); setError(''); }}
            className={`flex-1 py-2 rounded-full text-sm font-extrabold transition ${
              loginMode === 'login' ? 'chip-active' : ''
            }`}
          >
            Login
          </button>
          <button
            onClick={() => { setLoginMode('register'); setError(''); }}
            className={`flex-1 py-2 rounded-full text-sm font-extrabold transition ${
              loginMode === 'register' ? 'chip-active' : ''
            }`}
          >
            Registrar
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl text-sm font-semibold" style={{ background: 'var(--danger-soft)', border: '1px solid var(--danger-line)', color: 'var(--danger)' }}>
            {error}
          </div>
        )}

        <div className="space-y-3">
          {loginMode === 'register' && (
            <label className="block min-w-0">
              <span className="field-label">Nome</span>
            <input
              type="text"
              placeholder="Seu nome"
              value={authData.displayName}
              onChange={(e) => setAuthData({ ...authData, displayName: e.target.value })}
              className="input-field py-3"
              disabled={loading}
              autoComplete="name"
            />
            </label>
          )}
          <label className="block min-w-0">
            <span className="field-label">Email</span>
          <input
            type="email"
            placeholder="Email"
            value={authData.email}
            onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
            className="input-field py-3"
            disabled={loading}
            autoComplete="email"
          />
          </label>
          <label className="block min-w-0">
            <span className="field-label">Senha</span>
          <input
            type="password"
            placeholder="Senha"
            value={authData.password}
            onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
            className="input-field py-3"
            disabled={loading}
            autoComplete={loginMode === 'register' ? 'new-password' : 'current-password'}
            onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
          />
          </label>
          <button
            onClick={handleAuth}
            disabled={loading}
            className="btn-primary w-full py-3 text-sm"
          >
            {loading ? 'Aguarde...' : (loginMode === 'login' ? 'Entrar' : 'Criar Conta')}
          </button>
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full" style={{ borderTop: '1px solid var(--line)' }}></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-2 font-bold" style={{ background: 'var(--surface)', color: 'var(--muted)' }}>ou</span>
          </div>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="btn-secondary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          {loading ? 'Aguarde...' : 'Continuar com Google'}
        </button>

        <div className="mt-3">
          <InstallApp variant="button" />
        </div>

        {loginMode === 'register' && (
          <p className="text-xs font-semibold text-center mt-4" style={{ color: 'var(--muted)' }}>
            Ao criar uma conta, você concorda com nossos termos de uso
          </p>
        )}
      </div>
    </div>
  );
};

export default LoginScreen;
