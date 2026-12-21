import { useState } from 'react';
import { ArrowLeft, LogIn, Sparkles, UserPlus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AuthModal.css';

export default function AuthModal({
  onClose,
  onSuccess,
  onBackToWelcome,
  initialMode = 'login',
  isGate = false,
  isPage = false,
}) {
  const { login, loginAsDemo, registerKid } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ageGroup, setAgeGroup] = useState('9-11');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const isRegistration = mode === 'register';
      const user = isRegistration
        ? await registerKid({
            name,
            email,
            password,
            ageGroup,
            avatar: 'astronaut-blue',
          })
        : await login(email, password);

      onSuccess(
        user,
        isRegistration
          ? 'Kid account created successfully. Welcome to Vyom Drishti!'
          : undefined
      );
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`auth-backdrop${isPage ? ' auth-backdrop-page' : ''}`}
      role={isPage ? 'main' : 'dialog'}
      aria-modal={isPage ? undefined : 'true'}
      aria-labelledby="auth-modal-title"
      onClick={isGate || isPage ? undefined : onClose}
    >
      <div className={`auth-dialog${isPage ? ' auth-dialog-page' : ''}`} onClick={(e) => e.stopPropagation()}>
        {isPage && (
          <button type="button" className="auth-back-button" onClick={onBackToWelcome}>
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Back to Welcome</span>
          </button>
        )}

        {!isGate && !isPage && (
          <button
            type="button"
            className="auth-close"
            onClick={onClose}
            aria-label="Close login dialog"
          >
            <X size={18} />
          </button>
        )}

        <div className="auth-brand">
          <img
            className="auth-brand-logo"
            src="/images/vyom-drishti-logo.png"
            alt="Vyom Drishti cosmic eye logo"
          />
          <p className="auth-brand-tagline">Your Space. Your Experiments.</p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab-btn ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab-btn ${mode === 'register' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Kid Sign Up
          </button>
        </div>

        <h2 id="auth-modal-title" className="auth-title">
          {mode === 'login' ? 'Welcome Back, Explorer!' : 'Join Vyom Drishti!'}
        </h2>
        <p className="auth-sub">
          {mode === 'login'
            ? 'Sign in to open your Space Dashboard.'
            : 'Create your Space Explorer account to save missions, badges, and ideas!'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="auth-field">
                <label htmlFor="auth-name" className="auth-label">
                  Explorer Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={40}
                  className="auth-input"
                  value={name}
                  placeholder="e.g. Aarav"
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-age" className="auth-label">
                  Age Group
                </label>
                <select
                  id="auth-age"
                  className="auth-select"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                >
                  <option value="6-8">6–8 years</option>
                  <option value="9-11">9–11 years</option>
                  <option value="12-14">12–14 years</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </>
          )}

          <div className="auth-field">
            <label htmlFor="auth-email" className="auth-label">
              {mode === 'register' ? 'Email' : 'Email or Username'}
            </label>
            <input
              id="auth-email"
              type={mode === 'register' ? 'email' : 'text'}
              required
              autoComplete="email"
              className="auth-input"
              value={email}
              placeholder="explorer@example.com"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="auth-password" className="auth-label">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              className="auth-input"
              value={password}
              placeholder="At least 6 characters"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="auth-error" role="alert" aria-live="polite">
              {error}
            </div>
          )}

          <button type="submit" className="auth-submit-btn" disabled={submitting}>
            {mode === 'login' ? (
              <LogIn size={16} aria-hidden="true" />
            ) : (
              <UserPlus size={16} aria-hidden="true" />
            )}
            <span>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Kid Account'}
            </span>
          </button>
        </form>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginTop: '0.9rem' }}>
          <button
            type="button"
            className="auth-tab-btn"
            style={{ border: '1px solid rgba(103, 232, 249, 0.45)', background: 'rgba(34, 211, 238, 0.14)', color: '#a5f3fc' }}
            onClick={() => onSuccess(loginAsDemo('kid'))}
          >
            Demo Kid Login
          </button>
          <button
            type="button"
            className="auth-tab-btn"
            style={{ border: '1px solid rgba(192, 132, 252, 0.45)', background: 'rgba(168, 85, 247, 0.16)', color: '#e9d5ff' }}
            onClick={() => onSuccess(loginAsDemo('admin'))}
          >
            Demo Admin Login
          </button>
        </div>

        <p className="auth-note">
          <Sparkles size={12} style={{ display: 'inline', marginRight: 4 }} aria-hidden="true" />
          Public sign-up creates Kid Explorer accounts only. Admin accounts are managed securely on the server.
        </p>
      </div>
    </div>
  );
}

